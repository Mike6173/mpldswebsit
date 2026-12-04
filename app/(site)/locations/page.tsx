import type { Metadata } from "next";
import Link from "next/link";
import { Wrap, H2, PageHead, Breadcrumbs, Buttons, ClosingCTA } from "@/components/blocks";
import { Reveal } from "@/components/motion";
import { COUNTIES, townsIn } from "@/lib/town-data";

export const metadata: Metadata = {
  title: "Locations: Monmouth, Middlesex & Ocean County NJ",
  description:
    "Web design, social media and AI help for businesses in Monmouth, Middlesex and Ocean County, NJ. Marlboro, Holmdel, Red Bank, Freehold, Toms River and more.",
  alternates: { canonical: "/locations" },
};

export default function LocationsPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: "Locations" }]} />
      <PageHead
        title={<>Areas I <span className="serif">serve.</span></>}
        intro="I'm based in Marlboro, NJ. I meet with businesses in person across Monmouth, Middlesex and Ocean County, and work with anyone online."
      >
        <Buttons center />
      </PageHead>
      <section className="pb-20 md:pb-28">
        <Wrap className="grid gap-20">
          {COUNTIES.map((c) => {
            const towns = townsIn(c.name);
            return (
              <div key={c.slug} className="grid gap-8 lg:grid-cols-[1fr_2fr]">
                <Reveal className="lg:sticky lg:top-28 lg:self-start">
                  <H2 className="text-[clamp(2rem,4vw,3.25rem)]">
                    <Link href={`/locations/${c.slug}`} className="hover:underline decoration-ink/20 underline-offset-8">{c.name}</Link>
                  </H2>
                  <p className="mt-4 max-w-sm text-[17px] leading-relaxed text-ink-2">{c.intro}</p>
                </Reveal>
                <Reveal delay={0.1}>
                  <ul className="grid border-t border-ink/15 sm:grid-cols-2 sm:gap-x-10">
                    {towns.map((t) => (
                      <li key={t.slug} className="border-b border-ink/15">
                        <Link href={`/locations/${t.slug}`} className="group flex items-baseline justify-between gap-3 py-4">
                          <span className="text-xl font-semibold tracking-tight transition-transform duration-500 group-hover:translate-x-2">{t.name}</span>
                          {t.includes?.length ? <span className="truncate text-[13px] text-ink-3">+ {t.includes.join(", ")}</span> : null}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </Reveal>
              </div>
            );
          })}
          <p className="text-center text-lg text-ink-2">Somewhere else? That&apos;s fine. Most of the work happens online, so I work with businesses anywhere.</p>
        </Wrap>
      </section>
      <ClosingCTA />
    </>
  );
}
