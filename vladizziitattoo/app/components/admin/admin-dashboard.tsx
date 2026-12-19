"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CalendarDays, ExternalLink, Images, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { logout } from "@/app/actions/auth";
import { BookingsPanel, type AdminBooking } from "./bookings-panel";
import { GalleryPanel, type AdminImage } from "./gallery-panel";
import { Toaster } from "./toast";

type Tab = "bookings" | "gallery";

function Stat({ label, value, highlight }: { label: string; value: number; highlight?: boolean }) {
  return (
    <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 px-4 py-3">
      <p className={cn("text-2xl", highlight ? "text-amber-300" : "text-white")}>{value}</p>
      <p className="text-xs text-zinc-500">{label}</p>
    </div>
  );
}

export function AdminDashboard({
  bookings,
  images,
  today,
}: {
  bookings: AdminBooking[];
  images: AdminImage[];
  /** "YYYY-MM-DD" */
  today: string;
}) {
  const [tab, setTab] = useState<Tab>("bookings");
  const newCount = bookings.filter((b) => b.status === "pending" && b.date >= today).length;
  const upcomingConfirmed = bookings.filter((b) => b.status === "confirmed" && b.date >= today).length;

  const tabs: { value: Tab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { value: "bookings", label: "Bookings", icon: <CalendarDays className="h-4 w-4" />, badge: newCount },
    { value: "gallery", label: "Gallery", icon: <Images className="h-4 w-4" /> },
  ];

  return (
    <div className="min-h-screen bg-black px-4 pb-24 pt-8 font-light text-white sm:px-8 sm:pt-12">
      <div className="mx-auto flex max-w-5xl flex-col gap-6">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl font-light">Admin</h1>
            <p className="text-sm text-zinc-500">Bookings and gallery for vladizzii.com</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white"
            >
              <ExternalLink className="h-4 w-4" /> Site
            </Link>
            <form action={logout}>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 px-3 py-2 text-sm text-zinc-300 hover:bg-zinc-800 hover:text-white"
              >
                <LogOut className="h-4 w-4" /> Log out
              </button>
            </form>
          </div>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-3">
          <Stat label="New requests" value={newCount} highlight={newCount > 0} />
          <Stat label="Upcoming sessions" value={upcomingConfirmed} />
          <Stat label="Photos" value={images.length} />
        </div>

        {/* Tabs */}
        <div className="sticky top-0 z-20 -mx-4 bg-black/80 px-4 py-2 backdrop-blur sm:mx-0 sm:rounded-2xl sm:px-2">
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-zinc-900 p-1">
            {tabs.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => setTab(t.value)}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm transition",
                  tab === t.value ? "bg-white text-black" : "text-zinc-300 hover:text-white",
                )}
              >
                {t.icon}
                {t.label}
                {!!t.badge && (
                  <span className="rounded-full bg-amber-400 px-1.5 text-xs text-black">{t.badge}</span>
                )}
              </button>
            ))}
          </div>
        </div>

        {tab === "bookings" ? <BookingsPanel bookings={bookings} /> : <GalleryPanel images={images} />}
      </div>
      <Toaster />
    </div>
  );
}
