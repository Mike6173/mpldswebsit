import type { Metadata } from "next";
import { PageTop, Breadcrumbs, H2, WorkShot, ClosingCTA, Wrap } from "@/components/blocks";
import { SERVICE_PROJECTS, ECOMMERCE_PROJECTS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Website Portfolio: Service Business Sites & Online Stores",
  description:
    "Websites built by Mike Lopez of MPL Digital Services in Marlboro, NJ. Service business sites and online stores. Every one is live, click to see it.",
  alternates: { canonical: "/portfolio" },
};

export default function PortfolioPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: "Website Portfolio" }]} />
      <PageTop title="Sites I've built" intro="These are all real and live. Click any one to check it out.">
        <nav aria-label="Jump to" className="flex flex-wrap gap-x-6 gap-y-2 font-semibold">
          <a href="#service-based" className="underline underline-offset-4 hover:text-[#ff8a5c]">Service businesses ({SERVICE_PROJECTS.length})</a>
          <a href="#ecommerce" className="underline underline-offset-4 hover:text-[#ff8a5c]">Online stores ({ECOMMERCE_PROJECTS.length})</a>
        </nav>
      </PageTop>

      <section id="service-based" className="scroll-mt-28 py-16 px-4 bg-white">
        <Wrap>
          <H2>Service businesses</H2>
          <p className="mt-3 text-lg text-gray-700">Sites built to get calls and quote requests.</p>
          <div className="mt-8 grid gap-x-8 gap-y-10 md:grid-cols-2">
            {SERVICE_PROJECTS.map((p, i) => <WorkShot key={p.url} project={p} priority={i < 2} />)}
          </div>
        </Wrap>
      </section>

      <section id="ecommerce" className="scroll-mt-28 py-16 px-4 bg-paper">
        <Wrap>
          <H2>Online stores</H2>
          <p className="mt-3 text-lg text-gray-700">Shops built to sell products online.</p>
          <div className="mt-8 grid gap-x-8 gap-y-10 md:grid-cols-2">
            {ECOMMERCE_PROJECTS.map((p) => <WorkShot key={p.url} project={p} />)}
          </div>
        </Wrap>
      </section>

      <ClosingCTA title="Want yours on this page?" />
    </>
  );
}
