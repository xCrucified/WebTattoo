import Link from "next/link";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-black px-6 text-center text-white">
      <p className="text-sm uppercase tracking-[0.3em] text-white/40">404</p>
      <h1 className="text-5xl font-light sm:text-6xl">Page not found</h1>
      <p className="max-w-md text-lg font-light text-white/60">
        This page doesn&apos;t exist or has moved. Let&apos;s get you back to the portfolio.
      </p>
      <Link
        href="/"
        className="inline-flex h-12 items-center justify-center rounded-[10px] border border-white/30 bg-black px-6 font-light shadow-[0_0_14px_rgba(255,255,255,0.18)] transition hover:border-white/60"
      >
        Back to home
      </Link>
    </main>
  );
}
