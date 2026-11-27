import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Hero, H2, SpecList, WorkShot, ClosingCTA, FaqList, JsonLd, faqSchema, Wrap } from "@/components/blocks";
import { NEEDS } from "@/lib/services";
import { TOWNS } from "@/lib/town-data";
import { getMarkdownPosts } from "@/lib/blog";
import { ALL_PROJECTS, SERVICE_PROJECTS, ECOMMERCE_PROJECTS, PHONE, PLATFORMS, COUNTY, EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Web Design & Digital Services in Marlboro, NJ | MPLDS" },
  description:
    "Mike Lopez builds websites, apps and social media for small businesses in Marlboro, NJ and Monmouth County. Any platform, SEO included. Call (732) 533-8578.",
  alternates: { canonical: "/" },
};

const STEPS = [
  { title: "Tell me what you need", text: "Call or fill out the form. Tell me what you have now and what's not working." },
  { title: "Get a straight price", text: "A real number in writing, with what's included. No surprise bills later." },
  { title: "I build it, you approve it", text: "You see it before it goes live. I launch it, make sure Google can find it, and I'm still around after." },
];

const FAQ = [
  { question: "Where are you located?", answer: `I'm based in Marlboro, NJ and work with businesses around ${COUNTY}. I also work with remote clients anywhere.` },
  { question: "What platforms can you build on?", answer: "WordPress, Shopify, Squarespace, Wix, Webflow, GoDaddy and fully custom code, plus iPhone and Android apps." },
  { question: "How much does a website cost?", answer: "It depends on what you need. Tell me about your business and I'll give you a real price up front, in writing, before any work starts." },
  { question: "Can we meet in person?", answer: "Yes, if you're nearby. I'm in Marlboro, so meeting in Marlboro, Manalapan, Holmdel, Colts Neck, Freehold or Matawan is easy." },
];

export default function HomePage() {
  const guides = getMarkdownPosts().slice(0, 4);
  const work = [SERVICE_PROJECTS[0], ECOMMERCE_PROJECTS[0], SERVICE_PROJECTS[1], ECOMMERCE_PROJECTS[1]];

  return (
    <>
      <JsonLd data={faqSchema(FAQ)} />
      <Hero
        title={<>Need a website in Marlboro? <span className="text-[#ff8a5c]">I&apos;ll build it.</span></>}
        subtitle={`Hey, I'm Mike. I build websites, apps and social media for small businesses in Marlboro, NJ and around ${COUNTY}. Tell me what you need and I'll give you a straight quote.`}
        images={ALL_PROJECTS.map((p) => p.image)}
      />

      <section className="py-16 px-4 bg-white">
        <Wrap>
          <H2>What do you need?</H2>
          <p className="mt-3 text-lg text-gray-700">Pick what sounds like you, or just call and tell me about your business.</p>
          <dl className="mt-6 grid lg:grid-cols-2 lg:gap-x-12 border-t-2 border-navy">
            {NEEDS.map((n) => (
              <div key={n.term} className="grid sm:grid-cols-[200px_1fr] gap-1 sm:gap-6 py-4 border-b border-gray-300">
                <dt className="font-heading font-bold text-navy">
                  {n.href ? <Link href={n.href} className="hover:text-accent-dark">{n.term}</Link> : <span className="text-gray-500">{n.term}</span>}
                </dt>
                <dd className={n.href ? "text-gray-700" : "text-gray-500"}>{n.detail}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6"><Link href="/services" className="font-semibold text-accent-dark hover:underline">See every service</Link></p>
        </Wrap>
      </section>

      <section className="py-16 px-4 bg-paper">
        <Wrap>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <H2>Real sites I&apos;ve built</H2>
            <Link href="/portfolio" className="font-semibold text-accent-dark hover:underline">See the full portfolio</Link>
          </div>
          <div className="mt-8 grid gap-x-8 gap-y-10 md:grid-cols-2">
            {work.map((p) => <WorkShot key={p.url} project={p} />)}
          </div>
        </Wrap>
      </section>

      <section className="py-16 px-4 bg-white">
        <Wrap className="grid gap-10 lg:grid-cols-[1fr_1.1fr] items-start">
          <div className="relative aspect-[4/3] border border-gray-300 overflow-hidden">
            <Image src="/work/aquapro.jpg" alt="Aqua-Pro Restoration website built by Mike Lopez" fill sizes="(max-width: 1024px) 100vw, 45vw" className="object-cover object-top" />
          </div>
          <div>
            <H2>One person, start to finish</H2>
            <p className="mt-3 text-lg text-gray-700">
              You deal with me the whole way. No call center, no handoffs. I build the site, set up the SEO and stick around after it&apos;s live.
            </p>
            <SpecList
              cols="sm:grid-cols-[160px_1fr]"
              rows={[
                { term: "Who", detail: "Mike Lopez" },
                { term: "Based in", detail: "Marlboro, NJ" },
                { term: "Builds on", detail: PLATFORMS.map((p) => p.name).join(", ") },
                { term: "Also does", detail: "Social media, Canva graphics, AI and automation setup. Video editing coming soon." },
                { term: "Reach me", detail: <><a href="tel:+17325338578" className="font-semibold text-accent-dark hover:underline">{PHONE}</a> or <a href={`mailto:${EMAIL}`} className="font-semibold text-accent-dark hover:underline break-all">{EMAIL}</a></> },
              ]}
            />
            <p className="mt-4"><Link href="/about" className="font-semibold text-accent-dark hover:underline">More about Mike</Link></p>
          </div>
        </Wrap>
      </section>

      <section className="py-16 px-4 bg-paper">
        <Wrap>
          <H2>How it works</H2>
          <div className="mt-8 grid md:grid-cols-3 border-t-2 border-navy">
            {STEPS.map((s) => (
              <div key={s.title} className="pt-6 pb-6 md:pr-8 md:[&:not(:first-child)]:pl-8 md:[&:not(:last-child)]:border-r border-gray-300 border-b md:border-b-0">
                <h3 className="text-xl font-bold text-navy">{s.title}</h3>
                <p className="mt-2 text-gray-700 leading-relaxed">{s.text}</p>
              </div>
            ))}
          </div>
        </Wrap>
      </section>

      <section className="py-16 px-4 bg-white">
        <Wrap className="grid gap-10 lg:grid-cols-2">
          <div>
            <H2>Local to Marlboro</H2>
            <p className="mt-3 text-lg text-gray-700">
              I live in Marlboro. If your business is nearby, we can sit down in person and figure it out. If not, that&apos;s fine too. Most of the work happens online.
            </p>
            <ul className="mt-6 border-t-2 border-navy columns-2">
              {TOWNS.map((t) => (
                <li key={t.slug} className="break-inside-avoid border-b border-gray-300">
                  <Link href={`/locations/${t.slug}`} className="block py-3 font-semibold text-navy hover:text-accent-dark">
                    Web design in {t.name}{t.includes?.length ? ` & ${t.includes[0]}` : ""}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <H2>Guides</H2>
            <p className="mt-3 text-lg text-gray-700">Short, plain-English answers to the questions business owners ask me most.</p>
            <ul className="mt-6 border-t-2 border-navy">
              {guides.map((g) => (
                <li key={g.slug} className="border-b border-gray-300">
                  <Link href={`/blog/${g.slug}`} className="block py-3 font-semibold text-accent-dark hover:underline">{g.title}</Link>
                </li>
              ))}
            </ul>
          </div>
        </Wrap>
      </section>

      <FaqList title="Quick answers" items={FAQ} />
      <ClosingCTA />
    </>
  );
}
