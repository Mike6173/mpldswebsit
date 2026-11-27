import type { Metadata } from "next";
import Link from "next/link";
import { PageTop, Breadcrumbs, H2, ClosingCTA, Wrap, CallButtons } from "@/components/blocks";
import { TOWNS } from "@/lib/town-data";

export const metadata: Metadata = {
  title: "Areas I Serve: Marlboro & Monmouth County, NJ",
  description:
    "Web design, social media and tech help for businesses in Marlboro, Manalapan, Freehold, Holmdel, Colts Neck, Matawan and Old Bridge, NJ. In person or online.",
  alternates: { canonical: "/locations" },
};

export default function LocationsPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: "Areas I serve" }]} />
      <PageTop
        title="Areas I serve"
        intro="I'm based in Marlboro, NJ. I meet with businesses in person around Monmouth County and work with anyone online."
      >
        <CallButtons />
      </PageTop>
      <section className="py-16 px-4 bg-white">
        <Wrap className="max-w-5xl">
          <H2>Towns near Marlboro</H2>
          <dl className="mt-6 border-t-2 border-navy">
            {TOWNS.map((t) => (
              <div key={t.slug} className="grid sm:grid-cols-[240px_1fr] gap-1 sm:gap-6 py-4 border-b border-gray-300">
                <dt className="font-heading font-bold">
                  <Link href={`/locations/${t.slug}`} className="text-navy hover:text-accent-dark">
                    {t.name}, NJ{t.includes?.length ? ` & ${t.includes.join(", ")}` : ""}
                  </Link>
                </dt>
                <dd className="text-gray-700">{t.intro[0]}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 text-lg text-gray-700">
            Somewhere else? That&apos;s fine. Most of the work happens online, so I work with businesses anywhere.
          </p>
        </Wrap>
      </section>
      <ClosingCTA />
    </>
  );
}
