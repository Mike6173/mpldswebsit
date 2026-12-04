import { Analytics } from "@vercel/analytics/next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { MobileBar } from "@/components/mobile-bar";
import { Tracker } from "@/components/tracker";
import { JsonLd } from "@/components/blocks";
import { MotionRoot } from "@/components/motion";
import { ALL_SERVICE_PAGES } from "@/lib/services";
import { TOWNS, COUNTIES, townsIn } from "@/lib/town-data";
import { BRAND, SHORT, SITE_URL, OWNER, EMAIL, TOWN, STATE, ZIP, COUNTY } from "@/lib/site";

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
    itemListElement: ALL_SERVICE_PAGES.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.name, url: `${SITE_URL}/services/${s.slug}` } })),
  },
};


/** Header, footer, phone bar, visitor tracking and business schema for every marketing page. */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={business} />
      <MotionRoot>
        <Header
          areas={COUNTIES.map((c) => ({ name: c.name, slug: c.slug, towns: townsIn(c.name).map((t) => ({ name: t.name, slug: t.slug })) }))}
        />
        <main id="main" className="flex-1">{children}</main>
        <Footer />
      </MotionRoot>
      <MobileBar />
      <Tracker />
      <Analytics />
    </>
  );
}
