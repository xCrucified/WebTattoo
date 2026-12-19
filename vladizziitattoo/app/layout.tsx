import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import Script from "next/script";
import Header from "./components/shared/header";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Vladizzii Tattoo",
  description: "Created by human, made for human",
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
