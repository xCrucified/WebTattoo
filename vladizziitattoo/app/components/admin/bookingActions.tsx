"use client";

import { useState } from "react";
import { deleteBooking, setBookingStatus } from "@/app/actions/booking";
import type { BookingStatus } from "@/lib/booking";
import { cn } from "@/lib/utils";

const base = "rounded-lg px-3 py-1.5 text-sm transition disabled:opacity-50";

export function BookingActions({ id, status }: { id: number; status: BookingStatus }) {
  const [busy, setBusy] = useState(false);

  async function run(action: () => Promise<{ ok: boolean; error?: string } | void>) {
    setBusy(true);
    try {
      const result = await action();
      if (result && !result.ok) alert(result.error);
    } catch {
      alert("Something went wrong. Please reload the page and try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {status !== "confirmed" && (
        <button
          disabled={busy}
          onClick={() => run(() => setBookingStatus(id, "confirmed"))}
          className={cn(base, "bg-white text-black hover:bg-zinc-200")}
        >
          Confirm
        </button>
      )}
      {status !== "cancelled" && (
        <button
          disabled={busy}
          onClick={() => run(() => setBookingStatus(id, "cancelled"))}
          className={cn(base, "bg-zinc-800 text-white hover:bg-zinc-700")}
        >
          Cancel
        </button>
      )}
      {status !== "pending" && (
        <button
          disabled={busy}
          onClick={() => run(() => setBookingStatus(id, "pending"))}
          className={cn(base, "bg-zinc-800 text-white hover:bg-zinc-700")}
        >
          Mark pending
        </button>
      )}
      <button
        disabled={busy}
        onClick={() => {
          if (confirm(`Delete booking ${id}? This can't be undone.`)) void run(() => deleteBooking(id));
        }}
        className={cn(base, "bg-red-600/80 text-white hover:bg-red-600")}
      >
        Delete
      </button>
    </div>
  );
}
