import type { Metadata, Viewport } from "next";
import { Geist, Instrument_Serif, Montserrat } from "next/font/google";
import "./globals.css";
import { BRAND, OWNER, SITE_URL } from "@/lib/site";

const geist = Geist({ variable: "--font-geist", subsets: ["latin"], display: "swap" });
const instrument = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-instrument" });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], weight: ["700", "800"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Web Design & Digital Services in Marlboro, NJ | MPLDS", template: "%s | MPLDS" },
  description:
    "Mike Lopez builds websites, apps and social media for small businesses in Marlboro, NJ and Monmouth County. Any platform, built to show up on Google. Call (732) 533-8578.",
  applicationName: BRAND,
  authors: [{ name: OWNER }],
  // Add the Search Console meta tag token here once the property is created:
  // verification: { google: "TOKEN" },
  openGraph: { type: "website", siteName: BRAND, locale: "en_US", url: SITE_URL },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
};

export const viewport: Viewport = { themeColor: "#f5f5f3" };

// Root layout: only <html>, fonts and site-wide metadata.
// The marketing site's header, footer and tracking live in app/(site)/layout.tsx
// (components/site-chrome.tsx), so the client portal and admin get their own layouts.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${geist.variable} ${instrument.variable} ${montserrat.variable}`}>
      <body className="min-h-dvh flex flex-col antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:bg-ink focus:text-white focus:rounded-full focus:px-4 focus:py-2">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
