"use client";

import { useEffect } from "react";

/** Full-page error message, shared by the public site and the admin panel. */
export function ErrorView({
  error,
  onRetry,
  text,
  homeHref,
}: {
  error: Error & { digest?: string };
  onRetry: () => void;
  text: { title: string; text: string; retry: string; home: string };
  homeHref: string;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-black px-6 text-center text-white">
      <h1 className="text-4xl font-light sm:text-5xl">{text.title}</h1>
      <p className="max-w-md text-lg font-light text-white/60">{text.text}</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex h-12 items-center justify-center rounded-[10px] border border-white/30 bg-black px-6 font-light shadow-[0_0_14px_rgba(255,255,255,0.18)] transition hover:border-white/60"
        >
          {text.retry}
        </button>
        <a
          href={homeHref}
          className="inline-flex h-12 items-center justify-center rounded-[10px] border border-white/15 px-6 font-light text-white/80 transition hover:text-white"
        >
          {text.home}
        </a>
      </div>
    </main>
  );
}
