import type { Metadata } from "next";
import Link from "next/link";
import { Wrap, H2, PageHead, Breadcrumbs, Buttons, ClosingCTA, FaqList, SpecList, JsonLd, faqSchema, TextLink } from "@/components/blocks";
import { Reveal } from "@/components/motion";
import { PRICING, DISCOUNTS, priceLabel, money, STARTING_PRICE, NEGOTIABLE, SITE_URL, BRAND, PHONE, PHONE_HREF } from "@/lib/site";

const title = `Website Prices: Small Business Sites from ${money(STARTING_PRICE)}`;
const description = `Small business websites from ${money(STARTING_PRICE)}, online stores, redesigns and social media. All plans negotiable, ${DISCOUNTS.second}% off your second website. Call ${PHONE}.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/pricing" },
  openGraph: { title, description, url: `${SITE_URL}/pricing` },
};

const price = (slug: string) => money(PRICING.find((p) => p.slug === slug)!.price);

const fits = [
  { term: "You just opened", detail: `The starter website at ${price("starter-website")}. Five pages is enough for a home page, your services, some photos, a bit about you and a way to get in touch. You can add pages later.` },
  { term: "You do several services", detail: `The business website at ${price("business-website")}. Each service gets its own page, and so do the towns you serve, so people searching for one specific job can land on the page about it.` },
  { term: "You sell products", detail: `An online store, from ${price("online-store")}. If you only sell a few things in person and don't want to ship, a regular website with photos and a phone number may be all you need.` },
  { term: "You have a site already", detail: `A redesign from ${price("website-redesign")} if the words and photos are still good. If it's only a broken form or an old phone number, pay for an hour or two at ${price("tech-help")} an hour instead.` },
  { term: "You have a site, but no time", detail: `Hosting and maintenance at ${price("hosting-maintenance")} a month if the site needs regular changes, social media at ${price("social-media")} a month if your pages have gone quiet, or an automation from ${price("automation")} if the same task keeps eating your evenings.` },
  { term: "What raises a price", detail: "More pages, more products, booking or payment features, text that has to be written from scratch, and connecting other software." },
  { term: "What keeps it down", detail: "Having your photos, logo and service list ready, starting with fewer pages, and picking one person to approve things. Tell me your budget when you call and I'll say what fits in it." },
];

const faq = [
  {
    question: "Why do some prices say \"from\"?",
    answer: "Those jobs change a lot from one business to the next. The starting price covers a simple version. You always get the exact price in writing before any work starts.",
  },
  {
    question: "Are there monthly costs after my website is built?",
    answer: `Your domain (around $10 to $25 a year) and hosting. I can host your site on my server for ${money(PRICING.find((p) => p.slug === "hosting")!.price)} a month, or ${money(PRICING.find((p) => p.slug === "hosting-maintenance")!.price)} a month with up to 2 hours of updates and fixes included. If your site is on Squarespace, Wix or Shopify, you pay their monthly plan directly instead.`,
  },
  {
    question: "How do the multi-site discounts work?",
    answer: `Your second website with me is ${DISCOUNTS.second}% off, and your fifth website is ${DISCOUNTS.fifth}% off. It works for a second business, a new brand or a separate site for one part of your business.`,
  },
  {
    question: "Do I own the website?",
    answer: "Yes. The domain and accounts are in your name. If you ever want to move on, everything goes with you.",
  },
  {
    question: "What if I need something that isn't on this list?",
    answer: "Call me and tell me what you need. Apps, custom features, extra pages and one-off fixes are all quoted the same way: a clear price in writing first.",
  },
];

export default function PricingPage() {
  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "OfferCatalog",
            name: `${BRAND} prices`,
            url: `${SITE_URL}/pricing`,
            itemListElement: PRICING.map((p) => ({
              "@type": "Offer",
              name: p.name,
              url: `${SITE_URL}${p.href}`,
              priceCurrency: "USD",
              ...(p.from || p.unit
                ? { priceSpecification: { "@type": "PriceSpecification", minPrice: p.price, priceCurrency: "USD" } }
                : { price: p.price }),
              seller: { "@id": `${SITE_URL}/#business` },
            })),
          },
          faqSchema(faq),
        ]}
      />
      <Breadcrumbs items={[{ name: "Pricing" }]} />
      <PageHead
        title={<>Simple, clear <span className="serif">prices.</span></>}
        intro={`Here's what things cost. ${NEGOTIABLE}`}
      >
        <Buttons center />
      </PageHead>

      <section className="pb-20 md:pb-28">
        <Wrap>
          <Reveal>
            <ul className="border-t border-ink/15">
              {PRICING.map((p) => (
                <li key={p.slug} id={p.slug} className="scroll-mt-28 grid gap-4 border-b border-ink/15 py-8 md:grid-cols-[1fr_200px_1.3fr] md:gap-10">
                  <h2 className="text-[clamp(1.5rem,2.6vw,2rem)]">
                    <Link href={p.href} className="hover:underline decoration-ink/20 underline-offset-8">{p.name}</Link>
                  </h2>
                  <p className="text-[clamp(1.5rem,2.6vw,2rem)] font-semibold tracking-tight">{priceLabel(p)}</p>
                  <ul className="text-[16px] leading-relaxed text-ink-2">
                    {p.includes.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal>
            <div className="mt-10 flex flex-col items-start gap-5 border-l-2 border-ink pl-6 md:flex-row md:items-center md:justify-between">
              <p className="max-w-2xl text-[clamp(1.25rem,2.2vw,1.6rem)] font-medium leading-snug">{NEGOTIABLE}</p>
              <a href={PHONE_HREF} className="shrink-0 rounded-full bg-ink px-6 py-3 text-[15px] font-medium text-white transition-transform duration-300 hover:-translate-y-0.5">Call {PHONE}</a>
            </div>
          </Reveal>
        </Wrap>
      </section>

      <section className="pb-20 md:pb-28">
        <Wrap className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <H2>Which one fits you.</H2>
            <p className="mt-5 max-w-sm text-lg leading-relaxed text-ink-2">
              Not sure? Call <a href={PHONE_HREF} className="underline underline-offset-4">{PHONE}</a> and tell me what you do. If you don&apos;t need the bigger one, I&apos;ll say so.
            </p>
          </Reveal>
          <SpecList rows={fits} cols="md:grid-cols-[240px_1fr]" />
        </Wrap>
      </section>

      <section className="bg-night py-20 text-white md:py-28">
        <Wrap className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <H2 light>Need more than <span className="serif">one site?</span></H2>
          </Reveal>
          <Reveal delay={0.1}>
            <dl className="border-t border-white/20">
              <div className="grid gap-2 border-b border-white/20 py-6 md:grid-cols-[200px_1fr]">
                <dt className="text-2xl font-semibold">{DISCOUNTS.second}% off</dt>
                <dd className="text-[17px] leading-relaxed text-white/75">Your second website with me. A second business, a new brand or a separate site for one part of what you do.</dd>
              </div>
              <div className="grid gap-2 border-b border-white/20 py-6 md:grid-cols-[200px_1fr]">
                <dt className="text-2xl font-semibold">{DISCOUNTS.fifth}% off</dt>
                <dd className="text-[17px] leading-relaxed text-white/75">Your fifth website with me. For owners and groups running several businesses.</dd>
              </div>
            </dl>
            <p className="mt-6 text-[15px] text-white/60">Discounts apply to the website build price. Ask when you call.</p>
          </Reveal>
        </Wrap>
      </section>

      <section className="py-20 md:py-28">
        <Wrap className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <Reveal>
            <H2>How that compares.</H2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-lg leading-relaxed text-ink-2">
              A small business website from a freelancer usually costs somewhere between $1,500 and $5,000, and agencies often charge $5,000 to $25,000 for the same size site. My prices sit below most of that range because you deal with me directly: no sales team, no account managers, and I only build what your business needs.
            </p>
            <p className="mt-5"><TextLink href="/blog/how-much-does-a-small-business-website-cost">Read the full guide: how much a small business website costs</TextLink></p>
          </Reveal>
        </Wrap>
      </section>

      <FaqList title="Pricing questions" items={faq} />
      <ClosingCTA title="Want an exact price?" text="Call or fill out the form. Tell me what you need and I'll send a written quote, usually within a day." />
    </>
  );
}
