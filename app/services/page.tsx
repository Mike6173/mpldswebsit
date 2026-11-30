import type { Metadata } from "next";
import Link from "next/link";
import { Wrap, PageHead, Breadcrumbs, Buttons, ClosingCTA } from "@/components/blocks";
import { Reveal, Frame } from "@/components/motion";
import { SERVICES, FOCUS_PAGES } from "@/lib/services";

export const metadata: Metadata = {
  title: "Services: Websites, Social Media & AI, Marlboro NJ",
  description:
    "Website and app development, social media posting and automation, and tech and AI consulting for small businesses in Marlboro, NJ. Video editing coming soon.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: "Services" }]} />
      <PageHead
        title={<>What I can do <span className="serif">for you.</span></>}
        intro="Most people come to me with a problem, not a service in mind. That's fine. Tell me what's going on and I'll tell you what makes sense."
      >
        <Buttons center />
      </PageHead>

      <section className="pb-20 md:pb-28">
        <Wrap className="grid gap-20 md:gap-28">
          {SERVICES.map((s, i) => (
            <article key={s.slug} className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
              <Reveal className={i % 2 ? "md:order-2" : ""}>
                <Link href={`/services/${s.slug}`} aria-label={s.name} className="block rounded-[28px] bg-[#e9e9e6] p-6 transition-transform duration-500 hover:-translate-y-1 md:p-10">
                  <Frame src={s.image} alt={s.imageAlt} host={s.imageHost} />
                </Link>
              </Reveal>
              <Reveal delay={0.1}>
                <h2 className="text-[clamp(2rem,4vw,3.25rem)]">
                  <Link href={`/services/${s.slug}`} className="hover:underline decoration-ink/20 underline-offset-8">{s.name}</Link>
                </h2>
                <p className="mt-4 text-lg leading-relaxed text-ink-2">{s.short}</p>
                <ul className="mt-6 border-t border-ink/15">
                  {s.get.slice(0, 3).map((g) => (
                    <li key={g.term} className="border-b border-ink/15 py-3 text-[16px] text-ink-2">
                      <span className="font-medium text-ink">{g.term}.</span> {g.detail}
                    </li>
                  ))}
                </ul>
                <Link href={`/services/${s.slug}`} className="mt-7 inline-flex rounded-full bg-ink px-6 py-3 text-[15px] font-medium text-white transition-transform duration-300 hover:-translate-y-0.5">
                  {s.name}
                </Link>
              </Reveal>
            </article>
          ))}
          <Reveal>
            <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
              <h2 className="text-[clamp(2rem,4vw,3.25rem)]">What people <span className="serif">ask for.</span></h2>
              <ul className="border-t border-ink/15">
                {FOCUS_PAGES.map((f) => (
                  <li key={f.slug} className="border-b border-ink/15">
                    <Link href={`/services/${f.slug}`} className="group grid gap-1 py-6 md:grid-cols-[260px_1fr] md:gap-6">
                      <span className="text-xl font-semibold tracking-tight transition-transform duration-500 group-hover:translate-x-1.5">{f.name}</span>
                      <span className="text-[17px] leading-relaxed text-ink-2">{f.short}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
          <Reveal>
            <div className="rounded-[28px] border border-dashed border-ink/20 px-6 py-12 text-center">
              <h2 className="text-[clamp(1.8rem,3.5vw,2.6rem)] text-ink-3">Video Editing</h2>
              <p className="mt-3 text-lg text-ink-3">Short clips, reels and promo videos for your business. Coming soon.</p>
            </div>
          </Reveal>
        </Wrap>
      </section>
      <ClosingCTA title="Not sure which one you need?" text="Call and tell me what's going on. If I'm not the right fit, I'll say so." />
    </>
  );
}
