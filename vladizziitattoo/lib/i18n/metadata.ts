import { DEFAULT_LOCALE, LOCALES, localePath, type Locale } from "./config";

/** Tells search engines this page's own address and its versions in the other languages. */
export function alternatesFor(locale: Locale, path: string) {
  return {
    canonical: localePath(locale, path),
    languages: {
      ...Object.fromEntries(LOCALES.map((l) => [l, localePath(l, path)])),
      "x-default": localePath(DEFAULT_LOCALE, path),
    },
  };
}
