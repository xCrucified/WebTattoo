import type { Metadata, Viewport } from "next";
import "../globals.css";
import { outfit } from "../fonts";
import { DevExtensionFix } from "../components/shared/dev-extension-fix";

// The admin panel is private: keep it out of search results.
export const metadata: Metadata = {
  title: "Admin · Vladizzii Tattoo",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "dark",
};

// Separate from the public site's layout: no site menu and no translations here.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className="font-thin max-w-[100vw] overflow-x-hidden bg-black"
    >
      <head>
        <DevExtensionFix />
      </head>
      <body className={`${outfit.className} antialiased`} suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
