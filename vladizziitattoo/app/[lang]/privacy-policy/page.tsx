import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PrivacyPolicy from "../../components/shared/privacy-policy";
import { DEFAULT_LOCALE, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { alternatesFor } from "@/lib/i18n/metadata";

interface Props {
  params: Promise<{ lang: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const { meta } = await getDictionary(locale);
  return {
    title: meta.privacyTitle,
    description: meta.privacyDescription,
    alternates: alternatesFor(locale, "/privacy-policy"),
  };
}

export default async function PrivacyPolicyPage({ params }: Props) {
  if (!isLocale((await params).lang)) notFound();
  return <PrivacyPolicy />;
}
