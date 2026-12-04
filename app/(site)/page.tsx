import type { Metadata } from "next";
import Link from "next/link";
import { Wrap, H2, Buttons, WorkCard, ClosingCTA, FaqList, JsonLd, faqSchema, TextLink } from "@/components/blocks";
import { Reveal, RiseWords, Showcase, Marquee, HoverList, ScrollWords, DrawLine } from "@/components/motion";
import { SERVICES } from "@/lib/services";
import { PRICING, DISCOUNTS, money } from "@/lib/site";
import { TOWNS } from "@/lib/town-data";
import { getMarkdownPosts } from "@/lib/blog";
import { SERVICE_PROJECTS, ECOMMERCE_PROJECTS, PLATFORMS, COUNTY } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Web Design & Digital Services in Marlboro, NJ | MPLDS" },
  description:
    "Mike Lopez builds websites, apps and social media for small businesses in Marlboro, NJ and Monmouth County, built to show up on Google. Call (732) 533-8578.",
  alternates: { canonical: "/" },
};

const STEPS = [
  { title: "Tell me what you need", text: "Call or fill out the form. Tell me what you have now and what's not working." },
  { title: "Get a straight price", text: "A real number in writing, with what's included. No surprise bills later." },
  { title: "I build it, you approve it", text: "You see it before it goes live. I launch it, get it on Google, and I'm still around after." },
];

const FAQ = [
  { question: "Where are you located?", answer: `I'm based in Marlboro, NJ and work with businesses around ${COUNTY}. I also work with people anywhere online.` },
  { question: "What platforms can you build on?", answer: "WordPress, Shopify, Squarespace, Wix, Webflow, GoDaddy and fully custom sites, plus iPhone and Android apps." },
  { question: "How much does a website cost?", answer: `A starter site with up to 5 pages is ${money(PRICING[0].price)} and a business site with up to 12 pages is ${money(PRICING[1].price)}. Your second website is ${DISCOUNTS.second}% off. All plans are up for negotiation, so give me a call and we can talk about price. See the pricing page for everything.` },
  { question: "Can we meet in person?", answer: "Yes, if you're nearby. I'm in Marlboro, so meeting in Marlboro, Manalapan, Holmdel, Colts Neck, Freehold or Matawan is easy." },
];

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "");

export default function HomePage() {
  const guides = getMarkdownPosts().slice(0, 3);
  const [aqua, oneSource, diverse, upgrade, gradiant] = SERVICE_PROJECTS;
  const [roma, modern] = ECOMMERCE_PROJECTS;
  const serviceImages: Record<string, string> = { "web-design": aqua.image, "social-media": modern.image, "tech-consulting": oneSource.image };

  return (
    <>
      <JsonLd data={faqSchema(FAQ)} />

      {/* Headline */}
      <section className="pt-14 pb-12 md:pt-24 md:pb-16">
        <Wrap className="text-center">
          <p className="anim-rise text-[15px] text-ink-3">Mike Lopez · MPL Digital Services</p>
          <h1 className="mx-auto mt-5 max-w-5xl text-[clamp(3rem,9vw,7.5rem)]">
            <RiseWords text="Digital services for small businesses." serifFrom={3} />
          </h1>
          <div className="anim-rise" style={{ animationDelay: "0.35s" }}>
            <ul className="mx-auto mt-8 flex max-w-3xl flex-col items-center justify-center gap-x-3 gap-y-2 text-lg text-ink sm:flex-row sm:flex-wrap md:text-xl">
              {[
                { label: "Web design", href: "/services/web-design" },
                { label: "Social media management", href: "/services/social-media" },
                { label: "AI automation", href: "/services/tech-consulting" },
              ].map((s, i) => (
                <li key={s.href} className="flex items-center gap-3">
                  {i > 0 && <span className="hidden size-1.5 rounded-full bg-ink/25 sm:block" aria-hidden="true" />}
                  <Link href={s.href} className="underline decoration-ink/20 underline-offset-[6px] transition-colors hover:decoration-ink">{s.label}</Link>
                </li>
              ))}
            </ul>
            <p className="mx-auto mt-5 max-w-xl text-[17px] leading-relaxed text-ink-2">
              Tell me what you need and I&apos;ll give you a straight quote.
            </p>
          </div>
          <div className="anim-rise" style={{ animationDelay: "0.45s" }}>
            <Buttons center className="mt-9" />
          </div>
        </Wrap>
      </section>

      {/* Real work, leaning back and straightening on scroll */}
      <section className="px-3 md:px-5">
        <Showcase
          shots={[
            { src: aqua.image, alt: `${aqua.name} website`, host: host(aqua.url) },
            { src: roma.image, alt: `${roma.name} website`, host: host(roma.url) },
            { src: modern.image, alt: `${modern.name} website`, host: host(modern.url) },
          ]}
        />
      </section>

      {/* Platforms */}
      <section className="py-14 md:py-20">
        <p className="mb-6 text-center text-[15px] text-ink-3">I build on whatever you need</p>
        <p className="sr-only">Platforms: {PLATFORMS.map((p) => p.name).join(", ")}.</p>
        <Marquee items={PLATFORMS.map((p) => p.name)} />
      </section>

      {/* Services with hover previews */}
      <section className="py-16 md:py-24">
        <Wrap>
          <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <H2>Here&apos;s how I can help.</H2>
            <TextLink href="/services">All services</TextLink>
          </Reveal>
          <HoverList
            rows={[
              ...SERVICES.map((s) => ({ title: s.name, text: s.short, href: `/services/${s.slug}`, image: serviceImages[s.slug] })),
              { title: "Video Editing", text: "Short clips, reels and promo videos for your business.", soon: true },
            ]}
          />
        </Wrap>
      </section>

      {/* Statement */}
      <section className="py-20 md:py-32">
        <Wrap>
          <ScrollWords
            className="mx-auto max-w-5xl text-center text-[clamp(1.9rem,4.4vw,3.6rem)] font-medium leading-[1.15] tracking-[-0.03em]"
            text="You deal with one person the whole way. I build your site, get it showing up on Google, and I'm still here after it goes live."
          />
        </Wrap>
      </section>

      {/* Work */}
      <section className="py-16 md:py-24">
        <Wrap>
          <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <H2>Some sites I&apos;ve <span className="serif">built.</span></H2>
            <TextLink href="/portfolio">See all the work</TextLink>
          </Reveal>
          <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
            {[oneSource, roma, diverse, gradiant].map((p, i) => (
              <Reveal key={p.url} delay={(i % 2) * 0.12}>
                <WorkCard project={p} />
              </Reveal>
            ))}
          </div>
          <p className="sr-only">Also built: {upgrade.name}.</p>
        </Wrap>
      </section>

      {/* How it works */}
      <section className="py-16 md:py-24">
        <Wrap>
          <Reveal><H2 className="mb-12">Pretty <span className="serif">simple.</span></H2></Reveal>
          <div className="relative grid gap-10 pt-10 md:grid-cols-3 md:gap-12">
            <DrawLine />
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={0.15 * i}>
                <h3 className="text-2xl md:text-3xl">{s.title}</h3>
                <p className="mt-3 text-[17px] leading-relaxed text-ink-2">{s.text}</p>
              </Reveal>
            ))}
          </div>
        </Wrap>
      </section>

      {/* Local */}
      <section className="px-3 py-6 md:px-5">
        <div className="rounded-[32px] bg-white px-5 py-16 md:px-12 md:py-20">
          <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[1fr_1.2fr]">
            <Reveal>
              <H2>Local to <span className="serif">Marlboro.</span></H2>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-2">
                I live in Marlboro. If your business is nearby, we can sit down in person and figure it out. If not, that&apos;s fine too. Most of the work happens online.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
            <ul className="border-t border-ink/15">
              {TOWNS.slice(0, 7).map((t) => (
                  <li key={t.slug} className="border-b border-ink/15">
                    <Link href={`/locations/${t.slug}`} className="group flex items-baseline justify-between gap-4 py-4">
                      <span className="text-2xl font-semibold tracking-tight transition-transform duration-500 group-hover:translate-x-2">{t.name}</span>
                      <span className="text-[15px] text-ink-3 transition-colors group-hover:text-ink">
                        Web design in {t.name}{t.includes?.length ? ` & ${t.includes[0]}` : ""}
                      </span>
                    </Link>
                  </li>
              ))}
            </ul>
            <p className="mt-6"><TextLink href="/locations">All {TOWNS.length} towns in Monmouth, Middlesex and Ocean County</TextLink></p>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Guides */}
      <section className="py-16 md:py-24">
        <Wrap>
          <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6">
            <H2>Guides</H2>
            <TextLink href="/blog">All guides</TextLink>
          </Reveal>
          <div className="grid gap-5 md:grid-cols-3">
            {guides.map((g, i) => (
              <Reveal key={g.slug} delay={i * 0.1}>
                <Link href={`/blog/${g.slug}`} className="group flex h-full flex-col justify-between rounded-[24px] bg-white p-7 transition-transform duration-500 hover:-translate-y-1.5">
                  <div>
                    <p className="text-[13px] text-ink-3">{g.category} · {g.readTime}</p>
                    <h3 className="mt-4 text-2xl leading-tight">{g.title}</h3>
                  </div>
                  <p className="mt-6 text-[15px] leading-relaxed text-ink-2">{g.excerpt}</p>
                </Link>
              </Reveal>
            ))}
          </div>
        </Wrap>
      </section>

      <FaqList items={FAQ} />
      <ClosingCTA />
    </>
  );
}
