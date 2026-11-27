import type { Metadata } from "next";
import { Wrap, PageHead, Breadcrumbs, ClosingCTA } from "@/components/blocks";
import { Reveal, WorkFilter } from "@/components/motion";
import { SERVICE_PROJECTS, ECOMMERCE_PROJECTS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Website Portfolio: Service Business Sites & Online Stores",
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
      <ClosingCTA title="Want yours on this page?" />
    </>
  );
}
