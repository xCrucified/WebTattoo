import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";

// Catches every address that isn't a page, so the 404 shows in the visitor's language.
export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const { notFound: text } = await getDictionary(isLocale(lang) ? lang : DEFAULT_LOCALE);
  return { title: text.title, alternates: { canonical: null, languages: {} } };
}

export default function UnknownPage() {
  notFound();
}
