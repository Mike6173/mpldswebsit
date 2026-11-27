import type { Metadata } from "next";
import Link from "next/link";
import { Wrap, PageHead, Breadcrumbs, Buttons, ClosingCTA } from "@/components/blocks";
import { Reveal } from "@/components/motion";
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
      <PageHead
        title={<>Areas I <span className="serif">serve.</span></>}
        intro="I'm based in Marlboro, NJ. I meet with businesses in person around Monmouth County and work with anyone online."
      >
        <Buttons center />
      </PageHead>
      <section className="pb-20 md:pb-28">
        <Wrap className="max-w-5xl">
          <Reveal>
            <ul className="border-t border-ink/15">
              {TOWNS.map((t) => (
                <li key={t.slug} className="border-b border-ink/15">
                  <Link href={`/locations/${t.slug}`} className="group grid gap-2 py-8 md:grid-cols-[280px_1fr] md:gap-10">
                    <span className="text-3xl font-semibold tracking-tight transition-transform duration-500 group-hover:translate-x-2">
                      {t.name}
                      {t.includes?.length ? <span className="block text-[15px] font-normal tracking-normal text-ink-3">and {t.includes.join(", ")}</span> : null}
                    </span>
                    <span className="text-[17px] leading-relaxed text-ink-2">{t.intro[0]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
          <p className="mt-10 text-center text-lg text-ink-2">Somewhere else? That&apos;s fine. Most of the work happens online, so I work with businesses anywhere.</p>
        </Wrap>
      </section>
      <ClosingCTA />
    </>
  );
}
