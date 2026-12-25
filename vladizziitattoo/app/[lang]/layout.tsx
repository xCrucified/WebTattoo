import type { Metadata, Viewport } from "next";
import "../globals.css";
import { montserrat, outfit } from "../fonts";
import Header from "../components/shared/header";
import { DevExtensionFix } from "../components/shared/dev-extension-fix";
import { DEFAULT_LOCALE, LOCALES, LOCALE_INFO, isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { alternatesFor } from "@/lib/i18n/metadata";
import { I18nProvider } from "@/lib/i18n/provider";

const SITE_URL = "https://www.vladizzii.com";
const SHARE_PHOTO = "/main_img/photo_5355173969113325595_x.jpg";

interface Props {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}

// Build the pages of every language ahead of time.
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

async function getLocale(params: Props["params"]) {
  const { lang } = await params;
  // Unknown values only happen for made-up addresses; pages answer those with a 404.
  return isLocale(lang) ? lang : DEFAULT_LOCALE;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const locale = await getLocale(params);
  const { meta } = await getDictionary(locale);
  const alternates = alternatesFor(locale, "/");

  return {
    metadataBase: new URL(SITE_URL),
    title: { default: meta.title, template: "%s · Vladizzii Tattoo" },
    description: meta.description,
    applicationName: "Vladizzii Tattoo",
    alternates,
    openGraph: {
      type: "website",
      url: alternates.canonical,
      siteName: "Vladizzii Tattoo",
      locale: LOCALE_INFO[locale].og,
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => LOCALE_INFO[l].og),
      title: meta.title,
      description: meta.description,
      images: [{ url: SHARE_PHOTO, alt: meta.photoAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: meta.title,
      description: meta.description,
      images: [SHARE_PHOTO],
    },
    robots: { index: true, follow: true },
  };
}

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

export default async function SiteLayout({ children, params }: Props) {
  const locale = await getLocale(params);
  const dictionary = await getDictionary(locale);
  const font = locale === "uk" ? montserrat : outfit;

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className="font-thin max-w-[100vw] overflow-x-hidden bg-black"
    >
      <head>
        <DevExtensionFix />
      </head>
      <body className={`${font.className} antialiased`} suppressHydrationWarning>
        <I18nProvider locale={locale} dictionary={dictionary}>
          <Header />
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
