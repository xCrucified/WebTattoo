import type { MetadataRoute } from "next";
import { LOCALES, localePath } from "@/lib/i18n/config";

const SITE_URL = "https://www.vladizzii.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = [
    { path: "/", changeFrequency: "weekly", priority: 1 },
    { path: "/privacy-policy", changeFrequency: "yearly", priority: 0.3 },
  ] as const;

  // One entry per page and language, each listing its other language versions.
  return pages.flatMap(({ path, changeFrequency, priority }) => {
    const url = (locale: (typeof LOCALES)[number]) => new URL(localePath(locale, path), SITE_URL).href;
    const languages = Object.fromEntries(LOCALES.map((locale) => [locale, url(locale)]));
    return LOCALES.map((locale) => ({ url: url(locale), changeFrequency, priority, alternates: { languages } }));
  });
}
