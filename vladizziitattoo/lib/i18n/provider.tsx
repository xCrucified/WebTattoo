"use client";

import React, { createContext, useContext } from "react";
import type { Dictionary } from "./dictionaries/pl";
import { localePath, type Locale } from "./config";

const I18nContext = createContext<{ locale: Locale; t: Dictionary } | null>(null);

/** Gives client components the texts of the current language (only that one is sent to the browser). */
export function I18nProvider({
  locale,
  dictionary,
  children,
}: {
  locale: Locale;
  dictionary: Dictionary;
  children: React.ReactNode;
}) {
  return <I18nContext.Provider value={{ locale, t: dictionary }}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error("useI18n must be used inside I18nProvider");
  return { ...context, href: (path: string) => localePath(context.locale, path) };
}
