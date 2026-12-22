import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Wrap, H2, PageHead, Breadcrumbs, Buttons, SpecList, WorkCard, ClosingCTA, FaqList, JsonLd, faqSchema, TextLink } from "@/components/blocks";
import { Reveal, Frame } from "@/components/motion";
import { INDUSTRIES, SOCIAL_INDUSTRIES, getIndustry } from "@/lib/industries";
import { TOWNS } from "@/lib/town-data";
import { SITE_URL, BRAND, PHONE, TOWN, STATE, PRICING, NEGOTIABLE, priceLabel } from "@/lib/site";

const socialPrice = PRICING.find((p) => p.slug === "social-media")!;

export const dynamicParams = false;

type Kind = "web-design" | "social-media";

export function generateStaticParams() {
  return [
    ...INDUSTRIES.map((i) => ({ slug: "web-design", industry: i.slug })),
    ...SOCIAL_INDUSTRIES.map((i) => ({ slug: "social-media", industry: i.slug })),
  ];
}

function copy(kind: Kind, slug: string) {
  const i = getIndustry(slug);
  if (!i) return null;
  if (kind === "social-media") return i.social ? { i, ...i.social } : null;
  return { i, ...i.web };
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string; industry: string }> }): Promise<Metadata> {
  const { slug, industry } = await params;
  const c = copy(slug as Kind, industry);
  if (!c) return {};
  const path = `/services/${slug}/${industry}`;
  return {
    title: { absolute: c.title },
    description: c.description,
    alternates: { canonical: path },
    openGraph: { title: c.title, description: c.description, url: `${SITE_URL}${path}` },
  };
}

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "");

export default async function IndustryPage({ params }: { params: Promise<{ slug: string; industry: string }> }) {
  const { slug, industry } = await params;
  const kind = slug as Kind;
  const c = copy(kind, industry);
  if (!c) notFound();
  const { i } = c;
  const isWeb = kind === "web-design";
  const serviceName = isWeb ? "Website & App Development" : "Social Media";
  const path = `/services/${slug}/${industry}`;
  const others = (isWeb ? INDUSTRIES : SOCIAL_INDUSTRIES).filter((x) => x.slug !== industry);
  const twin = isWeb ? (i.social ? `/services/social-media/${i.slug}` : null) : `/services/web-design/${i.slug}`;
  const faqs = [
    isWeb
      ? i.faq
      : { question: `Can you run social media for ${i.who}?`, answer: `Yes. I can post for you or set up automation so posts go out on their own. Send me photos from your jobs and I'll handle the rest. Call ${PHONE}.` },
    { question: "Where are you located?", answer: `I'm based in ${TOWN}, ${STATE}. I meet with businesses around Monmouth County in person and work with ${i.who} anywhere online.` },
    { question: isWeb ? "How much does it cost?" : "Do I have to make the posts?", answer: isWeb ? i.web.costAnswer ?? "It depends on how many pages you need and what the site has to do. Tell me about your business and I'll give you a real price up front, in writing." : "No. Send me photos when you have them and I'll write and schedule the posts." },
    ...(isWeb ? [] : [{ question: `How much does social media for ${i.who} cost?`, answer: `${priceLabel(socialPrice)}. What you get: ${socialPrice.includes.join(". ")}. ${NEGOTIABLE}` }]),
  ];
  const advice = isWeb ? i.web.advice : i.social?.advice;
  const first = i.projects[0];

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: c.h1,
            serviceType: isWeb ? "Web design" : "Social media management",
            audience: { "@type": "BusinessAudience", name: i.who },
            url: `${SITE_URL}${path}`,
            provider: { "@type": "LocalBusiness", "@id": `${SITE_URL}/#business`, name: BRAND, telephone: "+17325338578" },
            areaServed: ["New Jersey", "New York"],
          },
          faqSchema(faqs),
        ]}
      />
      <Breadcrumbs items={[{ name: "Services", href: "/services" }, { name: serviceName, href: `/services/${slug}` }, { name: i.trade }]} />
      <PageHead small={`${serviceName} for ${i.who}`} title={c.h1.replace(/^./, (m) => m.toUpperCase())} intro={c.intro}>
        <Buttons center />
      </PageHead>

      {isWeb && (
        <section className="px-3 md:px-5">
          <Reveal>
            <figure className="rounded-[32px] bg-[#e9e9e6] px-4 pt-10 pb-8 sm:px-10 md:pt-16">
              <a href={first.url} target="_blank" rel="noopener" className="mx-auto block max-w-4xl transition-transform duration-500 hover:-translate-y-1.5">
                <Frame src={first.image} alt={`${first.name} website`} host={host(first.url)} priority />
              </a>
              <figcaption className="mx-auto mt-6 max-w-2xl text-center text-[16px] leading-relaxed text-ink-2">{i.web.built}</figcaption>
            </figure>
          </Reveal>
        </section>
      )}

      <section className="py-20 md:py-28">
        <Wrap className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <H2>{isWeb ? <>What a site for {i.who} <span className="serif">needs.</span></> : <>Post ideas that <span className="serif">work.</span></>}</H2>
            {!isWeb && <p className="mt-5 max-w-sm text-lg leading-relaxed text-ink-2">I make the posts and schedule them, or set it up so they go out on their own.</p>}
          </Reveal>
          {isWeb ? (
            <SpecList rows={"needs" in c ? c.needs : []} cols="md:grid-cols-[240px_1fr]" />
          ) : (
            <Reveal>
              <ul className="border-t border-ink/15">
                {("ideas" in c ? c.ideas : []).map((idea) => (
                  <li key={idea} className="border-b border-ink/15 py-5 text-xl font-medium tracking-tight">{idea}</li>
                ))}
              </ul>
            </Reveal>
          )}
        </Wrap>
      </section>

      {advice && (
        <section className="py-16 md:py-24">
          <Wrap className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
            <Reveal className="lg:sticky lg:top-28 lg:self-start">
              <H2>Getting it right for <span className="serif">{i.who}.</span></H2>
            </Reveal>
            <SpecList rows={advice} cols="md:grid-cols-[240px_1fr]" />
          </Wrap>
        </section>
      )}

      {i.projects.length > 0 && (
        <section className="py-16 md:py-24">
          <Wrap>
            <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-6">
              <H2>{isWeb ? <>Sites I&apos;ve <span className="serif">built.</span></> : <>Websites I&apos;ve built for {i.who}</>}</H2>
              <TextLink href="/portfolio">See all the work</TextLink>
            </Reveal>
            <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
              {i.projects.map((p, n) => <Reveal key={p.url} delay={n * 0.12}><WorkCard project={p} /></Reveal>)}
            </div>
          </Wrap>
        </section>
      )}

      <FaqList title="Questions" items={faqs} />

      <section className="pb-20 md:pb-28">
        <Wrap className="grid gap-12 md:grid-cols-2">
          <Reveal>
            <p className="text-[15px] text-ink-3">{isWeb ? "Web design for other businesses" : "Social media for other businesses"}</p>
            <ul className="mt-4 border-t border-ink/15">
              {others.map((o) => (
                <li key={o.slug} className="border-b border-ink/15">
                  <Link href={`/services/${slug}/${o.slug}`} className="group block py-4 text-2xl font-semibold tracking-tight">
                    <span className="inline-block transition-transform duration-500 group-hover:translate-x-2">{o.trade}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            {twin && (
              <p className="mb-8 text-lg text-ink-2">
                Also see <TextLink href={twin}>{isWeb ? `social media for ${i.who}` : `web design for ${i.who}`}</TextLink>.
              </p>
            )}
            <p className="mb-8 text-lg text-ink-2">
              {isWeb ? (
                <>Guide: <TextLink href="/blog/how-much-does-a-small-business-website-cost">how much a small business website costs</TextLink>.</>
              ) : (
                <>Guide: <TextLink href="/blog/social-media-automation-small-business">how to automate social media for a small business</TextLink>.</>
              )}
            </p>
            <p className="text-[15px] text-ink-3">Areas I serve</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 border-t border-ink/15">
              {TOWNS.slice(0, 12).map((t) => (
                <li key={t.slug} className="border-b border-ink/15">
                  <Link href={`/locations/${t.slug}`} className="block py-3 text-[17px] text-ink-2 hover:text-ink">{t.name}</Link>
                </li>
              ))}
            </ul>
            <p className="mt-4"><TextLink href="/locations">All areas</TextLink></p>
          </Reveal>
        </Wrap>
      </section>

      <ClosingCTA title={isWeb ? "Want a site like these?" : "Want your pages active again?"} />
    </>
  );
}
