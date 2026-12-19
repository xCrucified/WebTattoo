"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/require-admin";
import { sendBookingNotification } from "@/lib/notify";
import {
  BOOKING_STATUSES,
  BOOKING_WINDOW_DAYS,
  LIMITS,
  SIZES,
  TIME_SLOTS,
  type BookingStatus,
} from "@/lib/booking";

export interface BookingInput {
  /** "YYYY-MM-DD" */
  date: string;
  timeSlot: string;
  name: string;
  contact: string;
  idea: string;
  placement?: string;
  size?: string;
  /** Honeypot: real visitors never see or fill this field. */
  website?: string;
}

export type BookingResult = { ok: true } | { ok: false; error: string };

const DAY_MS = 24 * 60 * 60 * 1000;

/** "YYYY-MM-DD" → Date at 00:00 UTC (how a @db.Date column stores it). */
function parseDateKey(key: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return null;
  const date = new Date(`${key}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== key ? null : date;
}

function todayUtc(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, max) : "";
}

/** Days that already have a confirmed session; shown as unavailable in the calendar. */
export async function getBookedDates(): Promise<string[]> {
  const bookings = await prisma.booking.findMany({
    where: { status: "confirmed", date: { gte: todayUtc() } },
    select: { date: true },
  });
  return [...new Set(bookings.map((b) => b.date.toISOString().slice(0, 10)))];
}

export async function createBooking(input: BookingInput): Promise<BookingResult> {
  // Bots fill every field; pretend it worked and store nothing.
  if (input.website) return { ok: true };

  const date = parseDateKey(input.date);
  // Allow "today" in UTC as a one-day tolerance for time zones; the calendar itself starts tomorrow.
  const earliest = todayUtc();
  const latest = new Date(earliest.getTime() + (BOOKING_WINDOW_DAYS + 1) * DAY_MS);
  if (!date || date < earliest || date > latest) {
    return { ok: false, error: "Please pick a date from the calendar." };
  }

  if (!TIME_SLOTS.some((slot) => slot.value === input.timeSlot)) {
    return { ok: false, error: "Please pick a time of day." };
  }

  const name = clean(input.name, LIMITS.name);
  const contact = clean(input.contact, LIMITS.contact);
  const idea = typeof input.idea === "string" ? input.idea.trim().slice(0, LIMITS.idea) : "";
  const placement = clean(input.placement, LIMITS.placement) || null;
  const size = SIZES.some((s) => s.value === input.size) ? input.size! : null;

  if (name.length < 2) return { ok: false, error: "Please enter your name." };
  if (contact.length < 3) return { ok: false, error: "Please add a phone number, Instagram or email." };
  if (idea.length < 5) return { ok: false, error: "Please describe your tattoo idea in a few words." };

  const booked = await prisma.booking.findFirst({ where: { date, status: "confirmed" }, select: { id: true } });
  if (booked) {
    return { ok: false, error: "Sorry, that day was just booked. Please pick another date." };
  }

  // Light spam guard: at most 3 open requests from the same contact.
  const openFromContact = await prisma.booking.count({ where: { contact, status: "pending" } });
  if (openFromContact >= 3) {
    return { ok: false, error: "You already have open requests. Vlada will contact you soon." };
  }

  let saved;
  try {
    saved = await prisma.booking.create({
      data: { date, timeSlot: input.timeSlot, name, contact, idea, placement, size },
    });
  } catch (error) {
    console.error("Could not save booking", error);
    return { ok: false, error: "Something went wrong. Please try again in a moment." };
  }

  // Tell Vlada by email. Never fails the booking: it's already saved and
  // visible in the admin panel even if the email can't be sent.
  await sendBookingNotification({
    id: saved.id,
    date: input.date,
    timeSlot: saved.timeSlot,
    name: saved.name,
    contact: saved.contact,
    idea: saved.idea,
    placement: saved.placement,
    size: saved.size,
  });

  revalidatePath("/admin");
  return { ok: true };
}

export async function setBookingStatus(id: number, status: BookingStatus): Promise<BookingResult> {
  await requireAdmin();
  if (!BOOKING_STATUSES.includes(status)) throw new Error("Invalid status");

  // One confirmed session per day: refuse to confirm a second booking on a booked day.
  if (status === "confirmed") {
    const booking = await prisma.booking.findUnique({ where: { id }, select: { date: true } });
    if (!booking) return { ok: false, error: "Booking not found." };
    const clash = await prisma.booking.findFirst({
      where: { date: booking.date, status: "confirmed", id: { not: id } },
      select: { name: true },
    });
    if (clash) {
      return { ok: false, error: `Another booking (${clash.name}) is already confirmed for that day. Cancel it first.` };
    }
  }

  await prisma.booking.update({ where: { id }, data: { status } });
  revalidatePath("/admin");
  return { ok: true };
}

export async function deleteBooking(id: number): Promise<BookingResult> {
  await requireAdmin();
  const result = await prisma.booking.deleteMany({ where: { id } });
  revalidatePath("/admin");
  return result.count > 0 ? { ok: true } : { ok: false, error: "This booking was already deleted." };
}
