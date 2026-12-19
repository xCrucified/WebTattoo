"use client";

import React, { useMemo, useState } from "react";
import { AtSign, Check, Copy, Instagram, Mail, Phone, RotateCcw, Trash2, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { deleteBooking, setBookingStatus } from "@/app/actions/booking";
import { SIZES, TIME_SLOTS, labelFor, type BookingStatus } from "@/lib/booking";
import { toast, toastResult } from "./toast";
import { ConfirmButton, EmptyState, btnGhost, btnPrimary, runAction } from "./ui";

export interface AdminBooking {
  id: number;
  /** "YYYY-MM-DD" */
  date: string;
  timeSlot: string;
  name: string;
  contact: string;
  idea: string;
  placement: string | null;
  size: string | null;
  status: BookingStatus;
  /** ISO timestamp */
  createdAt: string;
}

type Filter = "new" | "confirmed" | "cancelled" | "past" | "all";

const FILTERS: { value: Filter; label: string }[] = [
  { value: "new", label: "New" },
  { value: "confirmed", label: "Confirmed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "past", label: "Past" },
  { value: "all", label: "All" },
];

const EMPTY_TEXT: Record<Filter, [string, string]> = {
  new: ["No new requests", "New booking requests from the website show up here."],
  confirmed: ["Nothing confirmed yet", "Confirm a request and it moves here."],
  cancelled: ["No cancelled bookings", "Cancelled requests are kept here until you delete them."],
  past: ["No past bookings", "Bookings from earlier days show up here."],
  all: ["No bookings yet", "Requests from the website's Book button show up here."],
};

const statusBadge: Record<BookingStatus, string> = {
  pending: "bg-amber-400/15 text-amber-300",
  confirmed: "bg-emerald-400/15 text-emerald-300",
  cancelled: "bg-zinc-700/60 text-zinc-400",
};
const statusLabel: Record<BookingStatus, string> = { pending: "New", confirmed: "Confirmed", cancelled: "Cancelled" };

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function dateParts(key: string) {
  const d = new Date(`${key}T00:00:00Z`);
  const opts = { timeZone: "UTC" } as const;
  return {
    day: d.toLocaleDateString("en-GB", { ...opts, day: "numeric" }),
    month: d.toLocaleDateString("en-GB", { ...opts, month: "short" }),
    weekday: d.toLocaleDateString("en-GB", { ...opts, weekday: "short" }),
  };
}

function timeAgo(iso: string) {
  const minutes = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "yesterday" : `${days} days ago`;
}

/** Turns what the client typed into a tappable link. */
function contactLink(contact: string): { href: string; icon: React.ReactNode; label: string } | null {
  const value = contact.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return { href: `mailto:${value}`, icon: <Mail className="h-4 w-4" />, label: "Email" };
  }
  const insta = value.match(/^(?:@|(?:https?:\/\/)?(?:www\.)?instagram\.com\/)([A-Za-z0-9._]{1,30})\/?$/);
  if (insta) {
    return { href: `https://instagram.com/${insta[1]}`, icon: <Instagram className="h-4 w-4" />, label: "Instagram" };
  }
  const digits = value.replace(/[\s\-().]/g, "");
  if (/^\+?\d{7,15}$/.test(digits)) {
    return { href: `tel:${digits}`, icon: <Phone className="h-4 w-4" />, label: "Call" };
  }
  return null;
}

function BookingCard({ booking, isPast }: { booking: AdminBooking; isPast: boolean }) {
  const [busy, setBusy] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const { day, month, weekday } = dateParts(booking.date);
  const link = contactLink(booking.contact);
  const long = booking.idea.length > 180;

  async function changeStatus(status: BookingStatus, message: string) {
    setBusy(true);
    const result = await runAction(() => setBookingStatus(booking.id, status));
    if (result) toastResult(result, message);
    setBusy(false);
  }

  return (
    <li
      className={cn(
        "flex gap-4 rounded-2xl border bg-zinc-900/70 p-4 sm:p-5",
        booking.status === "pending" && !isPast ? "border-amber-400/25" : "border-zinc-800",
        (booking.status === "cancelled" || isPast) && "opacity-75",
      )}
    >
      {/* Date block */}
      <div className="hidden w-16 shrink-0 flex-col items-center justify-start rounded-xl bg-black/60 py-2 text-center sm:flex">
        <span className="text-[11px] uppercase tracking-wide text-zinc-500">{weekday}</span>
        <span className="text-2xl leading-tight text-white">{day}</span>
        <span className="text-xs uppercase text-zinc-400">{month}</span>
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate text-lg text-white">{booking.name}</p>
            <p className="text-sm text-zinc-400">
              <span className="text-zinc-200 sm:hidden">
                {weekday} {day} {month} ·{" "}
              </span>
              {labelFor(TIME_SLOTS, booking.timeSlot)} · requested {timeAgo(booking.createdAt)}
            </p>
          </div>
          <span className={cn("rounded-full px-2.5 py-1 text-xs", statusBadge[booking.status])}>
            {isPast && booking.status !== "cancelled" ? "Past" : statusLabel[booking.status]}
          </span>
        </div>

        {/* Contact */}
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {link ? (
            <a
              href={link.href}
              target={link.href.startsWith("http") ? "_blank" : undefined}
              rel="noopener noreferrer"
              className="inline-flex max-w-full items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm text-white hover:bg-white/10"
            >
              {link.icon}
              <span className="truncate">{booking.contact}</span>
            </a>
          ) : (
            <span className="inline-flex max-w-full items-center gap-2 rounded-xl bg-white/5 px-3 py-2 text-sm text-white">
              <AtSign className="h-4 w-4" />
              <span className="truncate">{booking.contact}</span>
            </span>
          )}
          <button
            type="button"
            title="Copy contact"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(booking.contact);
                toast("Contact copied");
              } catch {
                toast("Couldn't copy. Select the text instead.", "error");
              }
            }}
            className="rounded-xl bg-white/5 p-2 text-zinc-300 hover:bg-white/10 hover:text-white"
          >
            <Copy className="h-4 w-4" />
          </button>
        </div>

        {/* Message */}
        <div className="mt-3 rounded-xl bg-black/40 p-3">
          <p className={cn("whitespace-pre-wrap text-[15px] leading-relaxed text-zinc-200", !expanded && long && "line-clamp-3")}>
            {booking.idea}
          </p>
          {long && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="mt-1 text-sm text-zinc-400 underline-offset-2 hover:text-white hover:underline"
            >
              {expanded ? "Show less" : "Show full message"}
            </button>
          )}
          {(booking.placement || booking.size) && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {booking.placement && (
                <span className="rounded-lg bg-zinc-800 px-2 py-1 text-xs text-zinc-300">{booking.placement}</span>
              )}
              {booking.size && (
                <span className="rounded-lg bg-zinc-800 px-2 py-1 text-xs text-zinc-300">{labelFor(SIZES, booking.size)}</span>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-3 flex flex-wrap gap-2">
          {booking.status === "pending" && (
            <button disabled={busy} onClick={() => changeStatus("confirmed", "Booking confirmed. That day is now blocked.")} className={btnPrimary}>
              <Check className="h-4 w-4" /> Confirm
            </button>
          )}
          {booking.status !== "cancelled" && (
            <button disabled={busy} onClick={() => changeStatus("cancelled", "Booking cancelled")} className={btnGhost}>
              <X className="h-4 w-4" /> Cancel
            </button>
          )}
          {booking.status !== "pending" && (
            <button disabled={busy} onClick={() => changeStatus("pending", "Moved back to New")} className={btnGhost}>
              <RotateCcw className="h-4 w-4" /> Back to New
            </button>
          )}
          <ConfirmButton
            confirmLabel="Tap again to delete"
            disabled={busy}
            onConfirm={async () => {
              const result = await runAction(() => deleteBooking(booking.id));
              if (result) toastResult(result, "Booking deleted");
            }}
          >
            <Trash2 className="h-4 w-4" /> Delete
          </ConfirmButton>
        </div>
      </div>
    </li>
  );
}

export function BookingsPanel({ bookings }: { bookings: AdminBooking[] }) {
  const [filter, setFilter] = useState<Filter>("new");
  const today = todayKey();

  const groups = useMemo(() => {
    const upcoming = bookings.filter((b) => b.date >= today).sort((a, b) => a.date.localeCompare(b.date));
    const past = bookings.filter((b) => b.date < today).sort((a, b) => b.date.localeCompare(a.date));
    return {
      new: upcoming.filter((b) => b.status === "pending"),
      confirmed: upcoming.filter((b) => b.status === "confirmed"),
      cancelled: upcoming.filter((b) => b.status === "cancelled"),
      past,
      all: [...upcoming, ...past],
    } satisfies Record<Filter, AdminBooking[]>;
  }, [bookings, today]);

  const shown = groups[filter];
  const [emptyTitle, emptyText] = EMPTY_TEXT[filter];

  return (
    <section className="flex flex-col gap-5">
      <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <div className="flex w-max gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={cn(
                "flex items-center gap-2 rounded-full px-4 py-2 text-sm transition",
                filter === f.value ? "bg-white text-black" : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800",
              )}
            >
              {f.label}
              <span
                className={cn(
                  "min-w-5 rounded-full px-1.5 text-xs",
                  filter === f.value ? "bg-black/10" : f.value === "new" && groups.new.length ? "bg-amber-400 text-black" : "bg-zinc-800 text-zinc-400",
                )}
              >
                {groups[f.value].length}
              </span>
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 ? (
        <EmptyState title={emptyTitle} text={emptyText} />
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((b) => (
            <BookingCard key={b.id} booking={b} isPast={b.date < today} />
          ))}
        </ul>
      )}
    </section>
  );
}
