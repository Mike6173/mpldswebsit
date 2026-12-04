import type { Metadata } from "next";
import Link from "next/link";
import { Wrap, PageHead, Breadcrumbs, ClosingCTA } from "@/components/blocks";
import { Reveal, Frame } from "@/components/motion";
import { INDUSTRIES } from "@/lib/industries";

export const metadata: Metadata = {
  title: "Work by Industry: Restoration, Cleaning & More",
  description:
    "Websites Mike Lopez has built by industry: water restoration, cleaning, window cleaning, painting, food and beverage, e-commerce and more. See each one.",
  alternates: { canonical: "/industries" },
};

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "");

export default function IndustriesPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: "Work", href: "/portfolio" }, { name: "By industry" }]} />
      <PageHead
        title={<>Work by <span className="serif">industry.</span></>}
        intro="Every kind of business needs something a little different from its website. Pick yours to see what I'd build and the real site I made for it."
      />
      <section className="pb-24">
        <Wrap className="grid gap-x-8 gap-y-16 md:grid-cols-2">
          {INDUSTRIES.map((i, n) => {
            const p = i.projects[0];
            return (
              <Reveal key={i.slug} delay={(n % 2) * 0.1}>
                <article>
                  <Link
                    href={`/services/web-design/${i.slug}`}
                    className="block rounded-[28px] bg-[#e9e9e6] p-6 transition-transform duration-500 hover:-translate-y-1.5 md:p-9"
                    aria-label={`${i.trade} web design`}
                  >
                    <Frame src={p.image} alt={`${p.name} website`} host={host(p.url)} />
                  </Link>
                  <h2 className="mt-6 text-[clamp(1.7rem,3vw,2.4rem)]">
                    <Link href={`/services/web-design/${i.slug}`} className="hover:underline decoration-ink/20 underline-offset-8">
                      {i.trade}
                    </Link>
                  </h2>
                  <p className="mt-2 text-[16px] text-ink-3">{i.projects.map((x) => x.name).join(", ")}</p>
                  <p className="mt-3 text-[17px] leading-relaxed text-ink-2">{i.web.intro}</p>
                  <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
                    <Link href={`/services/web-design/${i.slug}`} className="font-medium text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink">
                      Web design
                    </Link>
                    {i.social && (
                      <Link href={`/services/social-media/${i.slug}`} className="font-medium text-ink underline decoration-ink/30 underline-offset-4 hover:decoration-ink">
                        Social media
                      </Link>
                    )}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </Wrap>
      </section>
      <ClosingCTA title="Don't see your industry?" text="I build for all kinds of small businesses. Tell me what you do and I'll tell you what your site needs." />
    </>
  );
}
