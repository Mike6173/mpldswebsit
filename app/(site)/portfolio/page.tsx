import type { Metadata } from "next";
import Link from "next/link";
import { Wrap, H2, PageHead, Breadcrumbs, ClosingCTA } from "@/components/blocks";
import { INDUSTRIES } from "@/lib/industries";
import { Reveal, WorkFilter } from "@/components/motion";
import { SERVICE_PROJECTS, ECOMMERCE_PROJECTS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Website Portfolio: Service Sites & Online Stores",
  description:
    "Websites built by Mike Lopez of MPL Digital Services in Marlboro, NJ. Service business sites and online stores. Every one is live, click to see it.",
  alternates: { canonical: "/portfolio" },
};

export default function PortfolioPage() {
  const projects = [
    ...SERVICE_PROJECTS.map((p) => ({ ...p, kind: "service" as const })),
    ...ECOMMERCE_PROJECTS.map((p) => ({ ...p, kind: "store" as const })),
  ];
  return (
    <>
      <Breadcrumbs items={[{ name: "Work" }]} />
      {/* Old links point at these spots */}
      <span id="service-based" />
      <span id="ecommerce" />
      <PageHead title={<>Sites I&apos;ve <span className="serif">built.</span></>} intro="Every one of these is real and live. Click any of them to check it out." />
      <section className="pb-24">
        <Wrap>
          <Reveal>
            <WorkFilter projects={projects} />
          </Reveal>
        </Wrap>
      </section>
      <section className="pb-24">
        <Wrap className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <H2>By <span className="serif">industry.</span></H2>
            <p className="mt-5 max-w-sm text-lg leading-relaxed text-ink-2">What a good site looks like for your kind of business, with the real sites I built for each.</p>
            <p className="mt-5"><Link href="/industries" className="font-medium underline decoration-ink/30 underline-offset-4 hover:decoration-ink">See work by industry</Link></p>
          </Reveal>
          <Reveal delay={0.1}>
            <ul className="border-t border-ink/15">
              {INDUSTRIES.map((i) => (
                <li key={i.slug} className="border-b border-ink/15">
                  <Link href={`/services/web-design/${i.slug}`} className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-5">
                    <span className="text-2xl font-semibold tracking-tight transition-transform duration-500 group-hover:translate-x-2">{i.trade} web design</span>
                    <span className="text-[15px] text-ink-3">{i.projects.map((p) => p.name).join(", ")}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
        </Wrap>
      </section>
      <ClosingCTA title="Want yours on this page?" />
    </>
  );
}
