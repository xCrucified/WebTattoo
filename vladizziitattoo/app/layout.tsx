import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import Header from "./components/shared/header";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const SITE_URL = "https://www.vladizzii.com";
const DESCRIPTION =
  "Custom tattoos by Vlada: fine line, lettering, cover-ups, Japanese style, dotwork, neotribal and more. See the portfolio and book a session online.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Vladizzii Tattoo · Custom tattoos by Vlada",
    template: "%s · Vladizzii Tattoo",
  },
  description: DESCRIPTION,
  applicationName: "Vladizzii Tattoo",
  keywords: ["tattoo", "tattoo artist", "custom tattoo", "fine line tattoo", "cover-up tattoo", "tattoo booking", "Vladizzii"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Vladizzii Tattoo",
    title: "Vladizzii Tattoo · Custom tattoos by Vlada",
    description: DESCRIPTION,
    images: [{ url: "/main_img/photo_5355173969113325595_x.jpg", alt: "Vlada, tattoo artist" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Vladizzii Tattoo · Custom tattoos by Vlada",
    description: DESCRIPTION,
    images: ["/main_img/photo_5355173969113325595_x.jpg"],
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning data-scroll-behavior="smooth" className="font-thin max-w-[100vw] overflow-x-hidden bg-black">
      <head>
        {process.env.NODE_ENV === "development" && (
          // Some browser extensions (e.g. Bitdefender) add `bis_skin_checked` to every
          // <div> before React hydrates, which floods dev with hydration-mismatch errors.
          // Strip it as soon as it appears. Dev only; production is unaffected.
          <Script
            id="strip-extension-attrs"
            strategy="beforeInteractive"
            dangerouslySetInnerHTML={{
              __html: `(function(){var A=["bis_skin_checked","bis_register"];function c(n){if(n.nodeType!==1)return;for(var i=0;i<A.length;i++){if(n.hasAttribute&&n.hasAttribute(A[i]))n.removeAttribute(A[i]);}var q=n.querySelectorAll?n.querySelectorAll("[bis_skin_checked],[bis_register]"):[];for(var j=0;j<q.length;j++){q[j].removeAttribute("bis_skin_checked");q[j].removeAttribute("bis_register");}}new MutationObserver(function(m){for(var k=0;k<m.length;k++){var r=m[k];if(r.type==="attributes")c(r.target);else for(var l=0;l<r.addedNodes.length;l++)c(r.addedNodes[l]);}}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:A});c(document.documentElement);})();`,
            }}
          />
        )}
      </head>
      <body className={`${outfit.className} antialiased`} suppressHydrationWarning>
        <Header />
        {children}
      </body>
    </html>
  );
}
