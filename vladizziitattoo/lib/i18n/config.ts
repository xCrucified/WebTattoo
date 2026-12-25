// Languages of the public site. Polish is the default and has no prefix in
// the address; the others live under /en and /uk (see proxy.ts).

export const LOCALES = ["pl", "en", "uk"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "pl";

/** Remembers the visitor's choice, so "/" opens in the language they picked. */
export const LOCALE_COOKIE = "site-lang";
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const LOCALE_INFO: Record<Locale, { name: string; short: string; dateLocale: string; og: string }> = {
  pl: { name: "Polski", short: "PL", dateLocale: "pl-PL", og: "pl_PL" },
  en: { name: "English", short: "EN", dateLocale: "en-GB", og: "en_GB" },
  uk: { name: "Українська", short: "UA", dateLocale: "uk-UA", og: "uk_UA" },
};

export function isLocale(value: string | undefined): value is Locale {
  return LOCALES.includes(value as Locale);
}

/** Address of a page in a language: ("en", "/privacy-policy") → "/en/privacy-policy". */
export function localePath(locale: Locale, path = "/"): string {
  if (locale === DEFAULT_LOCALE) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

/** Removes the language from an address: "/en/privacy-policy" → "/privacy-policy". */
export function stripLocale(pathname: string): string {
  const [, first, ...rest] = pathname.split("/");
  return isLocale(first) ? `/${rest.join("/")}` : pathname;
}

/** fill("Step {n} of 3", { n: 1 }) → "Step 1 of 3" */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key) => String(values[key] ?? match));
}
