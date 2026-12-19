"use client";

import React, { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "./toast";

export const btn =
  "inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-sm transition active:scale-[0.97] " +
  "disabled:cursor-not-allowed disabled:opacity-50";
export const btnPrimary = cn(btn, "bg-white text-black hover:bg-zinc-200");
export const btnGhost = cn(btn, "bg-zinc-800/80 text-zinc-100 hover:bg-zinc-700");
export const btnDanger = cn(btn, "bg-red-500/15 text-red-300 hover:bg-red-500/25");

/** Runs a server action, catching the "not logged in" case that throws. */
export async function runAction<T>(action: () => Promise<T>): Promise<T | null> {
  try {
    return await action();
  } catch {
    toast("Your session may have expired. Reload the page and log in again.", "error");
    return null;
  }
}

/**
 * Two-step button for destructive actions: the first tap arms it, the second
 * tap within a few seconds runs it. Works the same on touch and mouse.
 */
export function ConfirmButton({
  children,
  confirmLabel,
  onConfirm,
  className,
  disabled,
  title,
}: {
  children: React.ReactNode;
  confirmLabel: string;
  onConfirm: () => Promise<void> | void;
  className?: string;
  disabled?: boolean;
  title?: string;
}) {
  const [armed, setArmed] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!armed) return;
    const timer = window.setTimeout(() => setArmed(false), 4000);
    return () => window.clearTimeout(timer);
  }, [armed]);

  return (
    <button
      type="button"
      title={title}
      disabled={disabled || busy}
      onClick={async () => {
        if (!armed) {
          setArmed(true);
          return;
        }
        setBusy(true);
        try {
          await onConfirm();
        } finally {
          setBusy(false);
          setArmed(false);
        }
      }}
      className={cn(className ?? btnDanger, armed && "bg-red-500 text-white hover:bg-red-500")}
    >
      {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {armed && !busy ? confirmLabel : children}
    </button>
  );
}

export function EmptyState({ title, text }: { title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-zinc-800 px-6 py-14 text-center">
      <p className="text-lg text-zinc-200">{title}</p>
      <p className="mt-1 text-sm text-zinc-500">{text}</p>
    </div>
  );
}
