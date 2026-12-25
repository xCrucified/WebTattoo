"use client";

import { cn } from "@/lib/utils";
import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { CalendarDays, Menu, X } from "lucide-react";

import AdCarousel from "./ad-carousel";
import LanguageSwitcher from "./language-switcher";
import BookingModal from "../modal/booking-modal";
import { OPEN_SCHEDULE_EVENT } from "@/lib/schedule";
import { stripLocale } from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/provider";

interface Props {
  className?: string;
}

/** Sections of the home page; the id is also the key of its name in the dictionary. */
const sections = ["home", "gallery", "about", "services", "testimonials", "answers"] as const;

/** Booking button: glowing outline pill. */
function BookButton({
  children,
  onClick,
  className,
  size = "md",
}: {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
  size?: "sm" | "md";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-2.5 rounded-full border border-white/25 bg-black",
        "font-light text-white",
        "shadow-[0_0_14px_rgba(255,255,255,0.15),inset_0_0_8px_rgba(255,255,255,0.1)]",
        "transition duration-300 hover:border-white/50 hover:shadow-[0_0_20px_rgba(255,255,255,0.28),inset_0_0_10px_rgba(255,255,255,0.15)] active:scale-95",
        size === "sm" ? "min-w-32 px-5 py-1.5 text-sm max-[359px]:min-w-0 max-[359px]:px-3.5" : "min-w-36 px-7 py-2 text-[15px]",
        className,
      )}
    >
      <CalendarDays className="h-4 w-4" />
      {children}
    </button>
  );
}

/** Which home-page section is currently in the middle of the screen. */
function useActiveSection(enabled: boolean) {
  const [active, setActive] = useState("home");

  useEffect(() => {
    if (!enabled) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      // A thin band across the middle of the viewport.
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const id of sections) {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [enabled]);

  return enabled ? active : null;
}

export const Header: React.FC<Props> = ({ className }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const { t, href } = useI18n();
  const onHome = stripLocale(usePathname()) === "/";
  const active = useActiveSection(onHome);

  // On the home page link to "#section" so the browser just scrolls;
  // elsewhere go to "/#section" (or "/en#section"), which loads the home page at that section.
  const sectionHref = (id: string) => (onHome ? `#${id}` : `${href("/")}#${id}`);

  // Close the phone menu when the screen becomes wide enough for the full bar.
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setIsMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // "Book" buttons anywhere on the page open the calendar.
  useEffect(() => {
    const open = () => {
      setIsMenuOpen(false);
      setIsModalOpen(true);
    };
    window.addEventListener(OPEN_SCHEDULE_EVENT, open);
    return () => window.removeEventListener(OPEN_SCHEDULE_EVENT, open);
  }, []);

  const closeSchedule = useCallback(() => setIsModalOpen(false), []);

  const toggleSchedule = () => {
    setIsMenuOpen(false);
    setIsModalOpen((prev) => !prev);
  };

  return (
    <>
      <AdCarousel className="absolute top-0 z-10" />

      <motion.header
        initial={{ y: "-100%", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className={cn("fixed inset-x-0 top-0 z-50 flex flex-col items-center px-3 pt-3 sm:pt-4", className)}
      >
        <nav
          aria-label={t.nav.label}
          className="
            grid h-16 w-full max-w-md grid-cols-[1fr_auto_1fr] items-center gap-1
            rounded-full border border-white/10 bg-black/60 pl-2 pr-2
            shadow-[16px_24px_20px_8px_rgba(0,0,0,0.4),inset_0_1px_0_0_rgba(255,255,255,0.06)]
            backdrop-blur-xl
            lg:flex lg:w-auto lg:max-w-none
          "
        >
          {/* Logo */}
          <Link
            href={sectionHref("home")}
            aria-label={t.nav.backToTop}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition hover:bg-white/5"
          >
            <Image src="/header_img/rose.svg" alt="" width={34} height={34} priority />
          </Link>

          <span aria-hidden="true" className="mx-2 hidden h-6 w-px bg-white/10 lg:block" />

          {/* Desktop links */}
          <ul className="hidden items-center lg:flex">
            {sections.map((id) => {
              const isActive = active === id;
              return (
                <li key={id}>
                  <Link
                    href={sectionHref(id)}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "relative block rounded-full px-3.5 py-2 text-[15px] font-light transition-colors duration-300 xl:px-4",
                      isActive ? "text-white" : "text-white/60 hover:text-white",
                    )}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-white/10"
                      />
                    )}
                    <span className="relative">{t.nav[id]}</span>
                  </Link>
                </li>
              );
            })}
          </ul>

          <span aria-hidden="true" className="mx-2 hidden h-6 w-px bg-white/10 lg:block" />

          {/* Desktop schedule */}
          <BookButton onClick={toggleSchedule} className="hidden lg:inline-flex">
            {t.nav.schedule}
          </BookButton>

          {/* Phone / tablet: Book sits in the middle (the columns on both sides are equally wide) */}
          <BookButton onClick={toggleSchedule} size="sm" className="lg:hidden">
            {t.nav.bookShort}
          </BookButton>

          <div className="flex items-center justify-self-end">
            {/* Switching keeps the visitor in the section they were reading. */}
            <LanguageSwitcher
              hash={active && active !== "home" ? `#${active}` : ""}
              onOpen={() => setIsMenuOpen(false)}
            />
            <button
              type="button"
              aria-label={isMenuOpen || isModalOpen ? t.nav.closeMenu : t.nav.openMenu}
              aria-expanded={isMenuOpen}
              onClick={() => {
                if (isModalOpen) {
                  setIsModalOpen(false);
                  return;
                }
                setIsMenuOpen((prev) => !prev);
              }}
              className="flex h-12 w-10 items-center justify-center rounded-full text-white transition hover:bg-white/5 sm:w-12 lg:hidden"
            >
              {isMenuOpen || isModalOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </nav>

        {/* Phone / tablet menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="
                mt-2 w-full max-w-md rounded-3xl border border-white/10 bg-black/85 p-3
                shadow-[16px_24px_20px_8px_rgba(0,0,0,0.4)] backdrop-blur-xl lg:hidden
              "
            >
              <ul className="flex flex-col">
                {sections.map((id) => {
                  const isActive = active === id;
                  return (
                    <li key={id}>
                      <Link
                        href={sectionHref(id)}
                        onClick={() => setIsMenuOpen(false)}
                        className={cn(
                          "flex items-center justify-between rounded-2xl px-4 py-3 text-lg font-light transition-colors",
                          isActive ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/5 hover:text-white",
                        )}
                      >
                        {t.nav[id]}
                        {isActive && <span className="h-1.5 w-1.5 rounded-full bg-white animate-glow" />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </motion.div>
          )}
          {isModalOpen && (
            <BookingModal onClose={closeSchedule} />
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
};

export default Header;
