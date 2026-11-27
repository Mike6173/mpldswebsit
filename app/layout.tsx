import type { Metadata, Viewport } from "next";
import { Montserrat, Source_Sans_3 } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { MobileBar } from "@/components/mobile-bar";
import { Tracker } from "@/components/tracker";
import { JsonLd } from "@/components/blocks";
import { SERVICES } from "@/lib/services";
import { TOWNS } from "@/lib/town-data";
import { BRAND, SHORT, SITE_URL, OWNER, EMAIL, PHONE, TOWN, STATE, ZIP, COUNTY } from "@/lib/site";

const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], weight: ["600", "700", "800"], display: "swap" });
const sourceSans = Source_Sans_3({ variable: "--font-source", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Web Design & Digital Services in Marlboro, NJ | MPLDS", template: "%s | MPLDS" },
  description:
    "Mike Lopez builds websites, apps and social media for small businesses in Marlboro, NJ and Monmouth County. Any platform, SEO included. Call (732) 533-8578.",
  applicationName: BRAND,
  authors: [{ name: OWNER }],
  // Add the Search Console meta tag token here once the property is created:
  // verification: { google: "TOKEN" },
  openGraph: { type: "website", siteName: BRAND, locale: "en_US", url: SITE_URL },
  twitter: { card: "summary_large_image" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
};

export const viewport: Viewport = { themeColor: "#0e3260" };

// Service-area business run from Mike's home: town and ZIP only, no street address.
const business = {
  "@context": "https://schema.org",
  "@type": ["LocalBusiness", "ProfessionalService"],
  "@id": `${SITE_URL}/#business`,
  name: BRAND,
  alternateName: SHORT,
  url: SITE_URL,
  logo: `${SITE_URL}/mplds.png`,
  image: `${SITE_URL}/opengraph-image`,
  telephone: "+17325338578",
  email: EMAIL,
  description:
    "Website and app development, SEO, social media management and automation, and technology and AI consulting for small businesses in Marlboro, NJ and Monmouth County.",
  address: { "@type": "PostalAddress", addressLocality: TOWN, addressRegion: STATE, postalCode: ZIP, addressCountry: "US" },
  areaServed: [
    ...TOWNS.map((t) => ({ "@type": "City", name: `${t.name}, ${STATE}` })),
    { "@type": "AdministrativeArea", name: `${COUNTY}, ${STATE}` },
  ],
  founder: { "@type": "Person", name: OWNER, url: `${SITE_URL}/about` },
  knowsAbout: ["Web design", "App development", "Search engine optimization", "Social media management", "Social media automation", "AI automation", "Technology consulting"],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Services",
    itemListElement: SERVICES.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.name, url: `${SITE_URL}/services/${s.slug}` } })),
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${montserrat.variable} ${sourceSans.variable}`}>
      <body className="min-h-dvh flex flex-col antialiased">
        <JsonLd data={business} />
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[200] focus:bg-navy focus:text-white focus:px-4 focus:py-2">
          Skip to content
        </a>
        <Header />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
        <MobileBar />
        <Tracker />
        <Analytics />
      </body>
    </html>
  );
}
