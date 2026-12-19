import { prisma } from "@/lib/prisma";
import { SIZES, TIME_SLOTS, labelFor, type BookingStatus } from "@/lib/booking";
import { cn } from "@/lib/utils";
import { BookingActions } from "./bookingActions";

const statusStyle: Record<BookingStatus, string> = {
  pending: "bg-amber-400/15 text-amber-300",
  confirmed: "bg-emerald-400/15 text-emerald-300",
  cancelled: "bg-zinc-700/60 text-zinc-400",
};

function formatDay(date: Date) {
  return date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export async function BookingList() {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  const bookings = await prisma.booking.findMany({
    where: { date: { gte: today } },
    orderBy: [{ date: "asc" }, { createdAt: "asc" }],
  });

  // New requests first, then confirmed, then cancelled.
  const order: BookingStatus[] = ["pending", "confirmed", "cancelled"];
  bookings.sort((a, b) => order.indexOf(a.status as BookingStatus) - order.indexOf(b.status as BookingStatus));
  const pending = bookings.filter((b) => b.status === "pending").length;

  return (
    <section className="mb-12">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-xl">Upcoming bookings ({bookings.length})</h2>
        {pending > 0 && <span className="text-sm text-amber-300">{pending} waiting for you</span>}
      </div>

      {bookings.length === 0 ? (
        <p className="rounded-lg border border-zinc-800 bg-zinc-900 p-6 text-zinc-400">No booking requests yet.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {bookings.map((b) => {
            const status = b.status as BookingStatus;
            return (
              <li key={b.id} className="rounded-lg border border-zinc-800 bg-zinc-900 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-lg">
                      {formatDay(b.date)} · {labelFor(TIME_SLOTS, b.timeSlot)}
                    </p>
                    <p className="text-zinc-300">
                      {b.name} · <span className="select-all">{b.contact}</span>
                    </p>
                  </div>
                  <span className={cn("rounded-full px-3 py-1 text-xs uppercase tracking-wide", statusStyle[status])}>
                    {status}
                  </span>
                </div>
                <p className="mt-3 whitespace-pre-wrap text-zinc-300">{b.idea}</p>
                {(b.placement || b.size) && (
                  <p className="mt-2 text-sm text-zinc-400">
                    {[b.placement, b.size && labelFor(SIZES, b.size)].filter(Boolean).join(" · ")}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <BookingActions id={b.id} status={status} />
                  <span className="text-xs text-zinc-500">Requested {b.createdAt.toLocaleString("en-GB")}</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
