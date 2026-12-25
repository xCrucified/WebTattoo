"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Globe } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  LOCALES,
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  LOCALE_INFO,
  localePath,
  stripLocale,
  type Locale,
} from "@/lib/i18n/config";
import { useI18n } from "@/lib/i18n/provider";

function rememberLocale(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=${LOCALE_COOKIE_MAX_AGE}; samesite=lax`;
}

/**
 * Language button with a menu. The options are ordinary links to the same page
 * in the other language, so they also work for search engines.
 */
export function LanguageSwitcher({ hash = "", onOpen }: { hash?: string; onOpen?: () => void }) {
  const { locale, t } = useI18n();
  const path = stripLocale(usePathname());
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // Close on a click elsewhere or Escape.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={`${t.nav.language}: ${LOCALE_INFO[locale].name}`}
        aria-expanded={open}
        aria-controls="language-menu"
        onClick={() => {
          if (!open) onOpen?.();
          setOpen(!open);
        }}
        className="flex h-11 items-center gap-1.5 rounded-full px-2 text-sm font-light text-white/80 transition hover:bg-white/5 hover:text-white lg:px-3"
      >
        <Globe aria-hidden="true" className="h-4 w-4" />
        {LOCALE_INFO[locale].short}
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id="language-menu"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="
              absolute right-0 top-full z-10 mt-4 w-48 origin-top-right rounded-3xl
              border border-white/10 bg-black/95 p-2 shadow-[0_24px_40px_rgba(0,0,0,0.6)]
            "
          >
            {LOCALES.map((option) => {
              const isCurrent = option === locale;
              return (
                <li key={option}>
                  <a
                    href={localePath(option, path) + hash}
                    hrefLang={option}
                    lang={option}
                    aria-current={isCurrent ? "true" : undefined}
                    onClick={(e) => {
                      rememberLocale(option);
                      if (isCurrent) e.preventDefault();
                      setOpen(false);
                    }}
                    onAuxClick={() => rememberLocale(option)}
                    className={cn(
                      "flex items-center justify-between rounded-2xl px-4 py-3 text-base font-light transition-colors",
                      isCurrent ? "bg-white/10 text-white" : "text-white/70 hover:bg-white/5 hover:text-white",
                    )}
                  >
                    {LOCALE_INFO[option].name}
                    {isCurrent && <Check aria-hidden="true" className="h-4 w-4" />}
                  </a>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export default LanguageSwitcher;
