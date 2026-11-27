import type { Metadata } from "next";
import Link from "next/link";
import { PageTop, Breadcrumbs, H2, SpecList, ClosingCTA, JsonLd, Wrap, CallButtons } from "@/components/blocks";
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
      <PageTop title="Hey, I'm Mike." intro={`I run MPL Digital Services out of ${TOWN}, NJ.`} />

      <section className="py-16 px-4 bg-white">
        <Wrap className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          <div className="space-y-5 text-lg leading-relaxed text-gray-700 max-w-[65ch]">
            <p>
              I&apos;ve always been into technology. These days I do a lot of tech consulting for businesses, mostly here in {TOWN} and around {COUNTY}.
            </p>
            <p>
              A lot of my work comes from cold calling and networking. People tell me a problem in their business and I help them figure it out.
              Sometimes that&apos;s a new website. Sometimes it&apos;s getting their social media running on autopilot. Sometimes it&apos;s an app or an AI tool that saves them a few hours a week.
            </p>
            <p>Whatever it is, I keep it simple and I explain it in plain English.</p>
            <CallButtons dark={false} className="pt-3" />
          </div>
          <aside>
            <Logo className="text-[26px]" />
            <SpecList
              cols="sm:grid-cols-[130px_1fr]"
              rows={[
                { term: "Name", detail: OWNER },
                { term: "Based in", detail: `${TOWN}, ${STATE}` },
                { term: "Websites & apps", detail: <Link href="/services/web-design" className="text-accent-dark hover:underline">Any platform, SEO included</Link> },
                { term: "Social media", detail: <Link href="/services/social-media" className="text-accent-dark hover:underline">Posting and automation</Link> },
                { term: "Tech & AI", detail: <Link href="/services/tech-consulting" className="text-accent-dark hover:underline">Tools, AI and automations</Link> },
                { term: "Graphics", detail: "Digital art and graphics in Canva" },
                { term: "Video editing", detail: "Coming soon" },
                { term: "Contact", detail: <><a href={PHONE_HREF} className="font-semibold text-accent-dark hover:underline">{PHONE}</a><br /><a href={`mailto:${EMAIL}`} className="text-accent-dark hover:underline break-all">{EMAIL}</a></> },
              ]}
            />
            <p className="mt-6 text-gray-700">
              Want short tips once in a while? <Link href="/newsletter" className="font-semibold text-accent-dark hover:underline">Join the newsletter</Link>.
            </p>
          </aside>
        </Wrap>
      </section>

      <section className="py-14 px-4 bg-paper">
        <Wrap>
          <H2>See what I&apos;ve built</H2>
          <p className="mt-3 text-lg text-gray-700">
            The <Link href="/portfolio" className="font-semibold text-accent-dark hover:underline">website portfolio</Link> has real, live sites for service businesses and online stores.
          </p>
        </Wrap>
      </section>

      <ClosingCTA title="Tell me what's going on." />
    </>
  );
}
