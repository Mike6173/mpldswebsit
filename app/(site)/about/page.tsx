import type { Metadata } from "next";
import Link from "next/link";
import { Wrap, PageHead, Breadcrumbs, Buttons, SpecList, ClosingCTA, JsonLd, TextLink } from "@/components/blocks";
import { Reveal, ScrollWords } from "@/components/motion";
import { Logo } from "@/components/logo";
import { SITE_URL, OWNER, TOWN, STATE, COUNTY, PHONE, PHONE_HREF, EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Mike Lopez | Web & Tech Help in Marlboro, NJ",
  description:
    "I'm Mike, a tech consultant in Marlboro, NJ. I help businesses with websites, apps, social media and AI. You tell me the problem, I help fix it.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          name: OWNER,
          jobTitle: "Technology Consultant",
          worksFor: { "@id": `${SITE_URL}/#business` },
          homeLocation: { "@type": "Place", name: `${TOWN}, ${STATE}` },
          url: `${SITE_URL}/about`,
        }}
      />
      <Breadcrumbs items={[{ name: "About" }]} />
      <PageHead title={<>Hey, I&apos;m <span className="serif">Mike.</span></>} intro={`I run MPL Digital Services out of ${TOWN}, NJ.`} />

      <section className="pb-16 md:pb-24">
        <Wrap>
          <ScrollWords
            className="mx-auto max-w-4xl text-center text-[clamp(1.7rem,3.8vw,3rem)] font-medium leading-[1.2] tracking-[-0.03em]"
            text="People tell me a problem in their business and I help them figure it out. Sometimes that's a website. Sometimes it's social media on autopilot. Sometimes it's an AI tool that saves a few hours a week."
          />
        </Wrap>
      </section>

      <section className="px-3 py-6 md:px-5">
        <div className="rounded-[32px] bg-white px-5 py-16 md:px-12 md:py-20">
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1.2fr_1fr]">
            <Reveal className="space-y-5 text-lg leading-relaxed text-ink-2">
              <p>I&apos;ve always been into technology. These days I do a lot of tech consulting for businesses, mostly here in {TOWN} and around {COUNTY}.</p>
              <p>A lot of my work comes from cold calling and networking. You won&apos;t get passed around. You call me, I do the work, and I explain it in plain English.</p>
              <p>Want short tips once in a while? <TextLink href="/newsletter">Join the newsletter</TextLink>.</p>
              <Buttons className="pt-4" />
            </Reveal>
            <div>
              <Reveal><Logo className="mb-8 text-[24px]" /></Reveal>
              <SpecList
                cols="md:grid-cols-[150px_1fr]"
                rows={[
                  { term: "Based in", detail: `${TOWN}, ${STATE}` },
                  { term: "Websites & apps", detail: <Link href="/services/web-design" className="underline decoration-ink/30 underline-offset-4 hover:text-ink">Any platform, built to show up on Google</Link> },
                  { term: "Social media", detail: <Link href="/services/social-media" className="underline decoration-ink/30 underline-offset-4 hover:text-ink">Posting and automation</Link> },
                  { term: "Tech & AI", detail: <Link href="/services/tech-consulting" className="underline decoration-ink/30 underline-offset-4 hover:text-ink">Tools, AI and automations</Link> },
                  { term: "Graphics", detail: "Digital art and graphics in Canva" },
                  { term: "Video editing", detail: "Coming soon" },
                  { term: "Contact", detail: <><a href={PHONE_HREF} className="font-medium text-ink">{PHONE}</a><br /><a href={`mailto:${EMAIL}`} className="break-all">{EMAIL}</a></> },
                ]}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 text-center">
        <Reveal>
          <p className="text-lg text-ink-2">Want to see the work? <TextLink href="/portfolio">Here are the sites I&apos;ve built</TextLink>.</p>
        </Reveal>
      </section>

      <ClosingCTA title="Tell me what's going on." />
    </>
  );
}
