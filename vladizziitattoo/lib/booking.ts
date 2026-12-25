// Shared booking constants, used by the booking form (client) and the
// booking actions (server).

export const TIME_SLOTS = [
  { value: "morning", label: "Morning" },
  { value: "afternoon", label: "Afternoon" },
  { value: "evening", label: "Evening" },
  { value: "any", label: "Any time" },
] as const;

export const SIZES = [
  { value: "small", label: "Small" },
  { value: "medium", label: "Medium" },
  { value: "large", label: "Large" },
  { value: "unsure", label: "Not sure" },
] as const;

export const BOOKING_STATUSES = ["pending", "confirmed", "cancelled"] as const;

export type TimeSlot = (typeof TIME_SLOTS)[number]["value"];
export type TattooSize = (typeof SIZES)[number]["value"];
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

/** Why a request was refused. The booking window shows it in the visitor's language. */
export type BookingErrorCode = "date" | "time" | "name" | "contact" | "idea" | "taken" | "tooMany" | "server";

/** Clients can book from tomorrow up to this many days ahead. */
export const BOOKING_WINDOW_DAYS = 90;

export const LIMITS = {
  name: 80,
  contact: 120,
  idea: 1500,
  placement: 80,
} as const;

/** "YYYY-MM-DD" for a local calendar day. */
export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Local Date (midnight) for a "YYYY-MM-DD" key. */
export function fromDateKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function labelFor<T extends { value: string; label: string }>(list: readonly T[], value?: string | null) {
  return list.find((item) => item.value === value)?.label ?? value ?? "";
}
