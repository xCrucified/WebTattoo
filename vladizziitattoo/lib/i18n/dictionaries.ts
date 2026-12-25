import type { Locale } from "./config";
import type { Dictionary } from "./dictionaries/pl";

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  pl: () => import("./dictionaries/pl").then((m) => m.pl),
  en: () => import("./dictionaries/en").then((m) => m.en),
  uk: () => import("./dictionaries/uk").then((m) => m.uk),
};

export const getDictionary = (locale: Locale) => dictionaries[locale]();
