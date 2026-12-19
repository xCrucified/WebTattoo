"use client";

// Shared building blocks for the home page sections, styled after the
// Portfolite layout: dark #0d0d0d cards, soft drop shadows, pill badges,
// glowing outline buttons.

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export type GalleryImage = { id: number; imageUrl: string };

/** Card surface used by service cards, reviews, FAQ rows and tags. */
export const panel = "bg-[#0d0d0d] shadow-[16px_24px_20px_8px_rgba(0,0,0,0.4)]";

/** Outer wrapper: consistent spacing on every screen size. */
export function Section({
  id,
  className,
  children,
}: {
  id: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-24 w-full px-4 py-16 sm:px-8 md:py-24 lg:px-12 xl:px-20 xl:py-[100px]",
        className,
      )}
    >
      <div className="mx-auto w-full max-w-[1200px]">{children}</div>
    </section>
  );
}

/** Small pill with a glowing dot, e.g. "• Tattoo services". */
export function SectionBadge({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "inline-flex w-fit items-center gap-2 rounded-full bg-[#0d0d0d] px-4 py-1.5",
        "shadow-[16px_24px_20px_8px_rgba(0,0,0,0.4),inset_0_2px_0_0_rgba(184,180,180,0.08)]",
        className,
      )}
    >
      <span className="h-2 w-2 rounded-full bg-white animate-glow" />
      <span className="text-sm font-light text-white sm:text-[15px]">{children}</span>
    </div>
  );
}

export function SectionTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <h2
      className={cn(
        "text-5xl font-light leading-[1.05] text-white sm:text-6xl lg:text-7xl xl:text-[88px]",
        className,
      )}
    >
      {children}
    </h2>
  );
}

export function SectionLead({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("text-lg font-light leading-relaxed text-white/60 md:text-xl", className)}>{children}</p>
  );
}

export function Tag({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-lg bg-[#0d0d0d] px-3 py-2.5 text-sm font-light text-white/65 sm:text-[15px]",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function TagList({ items, className }: { items: string[]; className?: string }) {
  return (
    <div className={cn("flex flex-wrap gap-2.5", className)}>
      {items.map((item) => (
        <Tag key={item}>{item}</Tag>
      ))}
    </div>
  );
}

const glowButton =
  "inline-flex h-12 items-center justify-center gap-2 rounded-[10px] border border-white/30 bg-black px-6 " +
  "text-base font-light text-white sm:text-lg " +
  "shadow-[0_0_14px_rgba(255,255,255,0.18),inset_0_0_8px_rgba(255,255,255,0.12)] " +
  "transition duration-300 hover:border-white/60 hover:shadow-[0_0_22px_rgba(255,255,255,0.3),inset_0_0_10px_rgba(255,255,255,0.18)] active:scale-95";

/** Glowing outline button. Pass href for a link, onClick for an action. */
export function GlowButton({
  children,
  href,
  onClick,
  className,
}: {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  className?: string;
}) {
  if (href) {
    return (
      <a href={href} className={cn(glowButton, className)}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} className={cn(glowButton, className)}>
      {children}
    </button>
  );
}

export function Divider({ className }: { className?: string }) {
  return <hr className={cn("w-full border-white/10", className)} />;
}

/** Fades content in once it scrolls into view. */
export function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.5, ease: "easeOut", delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Rounded photo used beside section text. */
export function SectionImage({
  src,
  alt,
  className,
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  if (!src) return null;
  return (
    <div className={cn("relative overflow-hidden rounded-[20px] bg-[#0d0d0d]", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className="h-full w-full object-cover grayscale transition duration-500 hover:scale-105 hover:grayscale-0"
      />
    </div>
  );
}
