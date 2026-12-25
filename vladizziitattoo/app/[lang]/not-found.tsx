"use client";

import Link from "next/link";
import { useI18n } from "@/lib/i18n/provider";

export default function NotFound() {
  const { t, href } = useI18n();

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-black px-6 text-center text-white">
      <p className="text-sm uppercase tracking-[0.3em] text-white/40">404</p>
      <h1 className="text-5xl font-light sm:text-6xl">{t.notFound.title}</h1>
      <p className="max-w-md text-lg font-light text-white/60">{t.notFound.text}</p>
      <Link
        href={href("/")}
        className="inline-flex h-12 items-center justify-center rounded-[10px] border border-white/30 bg-black px-6 font-light shadow-[0_0_14px_rgba(255,255,255,0.18)] transition hover:border-white/60"
      >
        {t.notFound.home}
      </Link>
    </main>
  );
}
