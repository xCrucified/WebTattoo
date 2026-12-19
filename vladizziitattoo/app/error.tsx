"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-black px-6 text-center text-white">
      <h1 className="text-4xl font-light sm:text-5xl">Something went wrong</h1>
      <p className="max-w-md text-lg font-light text-white/60">
        Sorry, this page couldn&apos;t load. Please try again in a moment.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={reset}
          className="inline-flex h-12 items-center justify-center rounded-[10px] border border-white/30 bg-black px-6 font-light shadow-[0_0_14px_rgba(255,255,255,0.18)] transition hover:border-white/60"
        >
          Try again
        </button>
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a
          href="/"
          className="inline-flex h-12 items-center justify-center rounded-[10px] border border-white/15 px-6 font-light text-white/80 transition hover:text-white"
        >
          Back to home
        </a>
      </div>
    </main>
  );
}
