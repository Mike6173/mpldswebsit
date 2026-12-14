import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Wrap, H2, PageHead, Breadcrumbs, Buttons, SpecList, WorkCard, ClosingCTA, FaqList, JsonLd, faqSchema, TextLink } from "@/components/blocks";
import { Reveal, HoverList } from "@/components/motion";
import { TOWNS, COUNTIES, getTown, getCounty, countyOf, townsIn, townDetails } from "@/lib/town-data";
import { SERVICES } from "@/lib/services";
import { INDUSTRIES } from "@/lib/industries";
import { getMarkdownPosts } from "@/lib/blog";
import { SITE_URL, BRAND, PHONE, STATE, ALL_PROJECTS, PRICING, priceLabel } from "@/lib/site";

const price = (slug: string) => priceLabel(PRICING.find((p) => p.slug === slug)!);

export const dynamicParams = false;

export function generateStaticParams() {
  return [...COUNTIES.map((c) => ({ town: c.slug })), ...TOWNS.map((t) => ({ town: t.slug }))];
}

export async function generateMetadata({ params }: { params: Promise<{ town: string }> }): Promise<Metadata> {
  const { town } = await params;
  const c = getCounty(town);
  if (c) {
    const title = c.seoTitle ?? `Web Design in ${c.name}, NJ`;
    const description = `Website design and web development for small businesses across ${c.name}, NJ, by Mike Lopez in Marlboro. Call ${PHONE} for a free quote.`;
    return { title, description, alternates: { canonical: `/locations/${town}` }, openGraph: { title, description, url: `${SITE_URL}/locations/${town}` } };
  }
  const t = getTown(town);
  if (!t) return {};
  // Titles past about 60 characters get cut (the layout adds " | MPLDS")
  const title = t.seoTitle ?? [`Web Design in ${t.name}, ${STATE} | Websites & SEO`, `Web Design in ${t.name}, ${STATE}`].find((x) => x.length <= 52)!;
  const description =
    t.seoDescription ??
    [
      `Web design, SEO and social media for businesses in ${t.name}${t.includes?.length ? ` and ${t.includes[0]}` : ""}, NJ, by Mike Lopez in nearby Marlboro. Call ${PHONE}.`,
      `Web design and SEO for ${t.name}, NJ businesses by Mike Lopez in Marlboro. Call ${PHONE}.`,
    ].find((x) => x.length <= 160)!;
  return { title, description, alternates: { canonical: `/locations/${town}` }, openGraph: { title, description, url: `${SITE_URL}/locations/${town}` } };
}

export default async function LocationPage({ params }: { params: Promise<{ town: string }> }) {
  const { town } = await params;
  const county = getCounty(town);
  if (county) return <CountyPage slug={town} />;
  const t = getTown(town);
  if (!t) notFound();
  const { notes, faq, nearby } = townDetails(t);
  const c = countyOf(t);
  const place = `${t.name}, ${STATE}`;
  // The guides town searchers ask about most (cost, choosing a designer, getting on Google)
  const TOWN_GUIDES = ["how-much-does-a-small-business-website-cost", "how-to-choose-a-web-designer", "google-business-profile-setup"];
  const posts = getMarkdownPosts();
  const guides = TOWN_GUIDES.map((s) => posts.find((p) => p.slug === s)).filter((p) => p !== undefined);
  const idx = TOWNS.findIndex((x) => x.slug === town);
  const work = [ALL_PROJECTS[idx % ALL_PROJECTS.length], ALL_PROJECTS[(idx + 3) % ALL_PROJECTS.length]];
  const faqs = [
    faq,
    { question: `Can we meet in person in ${t.name}?`, answer: `Yes. I'm based in Marlboro, so ${t.name} is a drive away. We can also do everything by phone and email.` },
    { question: `How much does a website cost in ${t.name}?`, answer: `The same as anywhere else I work: a starter website is ${price("starter-website")}, a business website is ${price("business-website")}, an online store is ${price("online-store")} and a redesign is ${price("website-redesign")}. Every price is on the pricing page, and all plans are up for negotiation.` },
    { question: `How do I get a quote for a website in ${t.name}?`, answer: `Call ${PHONE} or fill out the quote form with what you need. I'll get back to you with a straight price, usually within a day.` },
  ];

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: `Web Design in ${place}`,
            serviceType: "Web design",
            url: `${SITE_URL}/locations/${town}`,
            provider: { "@type": "LocalBusiness", "@id": `${SITE_URL}/#business`, name: BRAND, telephone: "+17325338578" },
            areaServed: [{ "@type": "Place", name: place }, ...(t.includes ?? []).map((p) => ({ "@type": "Place", name: `${p}, ${STATE}` }))],
          },
          faqSchema(faqs),
        ]}
      />
      <Breadcrumbs items={[{ name: "Locations", href: "/locations" }, { name: c.name, href: `/locations/${c.slug}` }, { name: t.name }]} />
      <PageHead
        small={t.includes?.length ? `Also covering ${t.includes.join(", ")}` : t.county}
        title={<>Web design in <span className="serif">{t.name},</span> NJ</>}
        intro={t.intro[0]}
      >
        <Buttons center />
      </PageHead>

      <section className="py-12 md:py-20">
        <Wrap className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <H2>For {t.name} <span className="serif">businesses.</span></H2>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink-2">
              {t.intro.slice(1).map((p) => <p key={p.slice(0, 30)}>{p}</p>)}
            </div>
          </Reveal>
          <SpecList rows={notes} cols="md:grid-cols-[200px_1fr]" />
        </Wrap>
      </section>

      <section className="py-16 md:py-24">
        <Wrap>
          <Reveal className="mb-10"><H2>What I can do in {t.name}</H2></Reveal>
          <HoverList rows={SERVICES.map((s) => ({ title: s.name, text: s.short, href: `/services/${s.slug}`, image: s.image }))} />
        </Wrap>
      </section>

      <section className="py-16 md:py-24">
        <Wrap>
          <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <H2>A couple of sites I&apos;ve <span className="serif">built.</span></H2>
            <TextLink href="/portfolio">See all the work</TextLink>
          </Reveal>
          <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
            {work.map((p, i) => <Reveal key={p.url} delay={i * 0.12}><WorkCard project={p} /></Reveal>)}
          </div>
        </Wrap>
      </section>

      <FaqList title={`${t.name} questions`} items={faqs} />

      <section className="pb-20 md:pb-28">
        <Wrap className="grid gap-12 md:grid-cols-3">
          <Reveal>
            <p className="text-[15px] text-ink-3">Nearby towns</p>
            <ul className="mt-4 border-t border-ink/15">
              {nearby.map((n) => (
                <li key={n.slug} className="border-b border-ink/15">
                  <Link href={`/locations/${n.slug}`} className="group block py-3 text-xl font-semibold tracking-tight">
                    <span className="inline-block transition-transform duration-500 group-hover:translate-x-2">{n.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-5"><TextLink href={`/locations/${c.slug}`}>All of {c.name}</TextLink></p>
          </Reveal>
          <Reveal delay={0.08}>
            <p className="text-[15px] text-ink-3">Web design by industry</p>
            <ul className="mt-4 border-t border-ink/15">
              {INDUSTRIES.slice(0, 5).map((i) => (
                <li key={i.slug} className="border-b border-ink/15">
                  <Link href={`/services/web-design/${i.slug}`} className="block py-3 text-[17px] text-ink-2 hover:text-ink">{i.trade}</Link>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.16}>
            <p className="text-[15px] text-ink-3">Guides</p>
            <ul className="mt-4 border-t border-ink/15">
              {guides.map((g) => (
                <li key={g.slug} className="border-b border-ink/15">
                  <Link href={`/blog/${g.slug}`} className="block py-3 text-[17px] text-ink-2 hover:text-ink">{g.title}</Link>
                </li>
              ))}
              <li className="border-b border-ink/15">
                <Link href="/pricing" className="block py-3 text-[17px] text-ink-2 hover:text-ink">Website prices</Link>
              </li>
            </ul>
          </Reveal>
        </Wrap>
      </section>

      <ClosingCTA title={`Need a website in ${t.name}?`} />
    </>
  );
}

function CountyPage({ slug }: { slug: string }) {
  const c = getCounty(slug)!;
  const towns = townsIn(c.name);
  const idx = COUNTIES.findIndex((x) => x.slug === slug);
  const work = [ALL_PROJECTS[idx % ALL_PROJECTS.length], ALL_PROJECTS[(idx + 4) % ALL_PROJECTS.length]];
  const faqs = [
    { question: `Do you do web development in ${c.name}, or just design?`, answer: `Both. I design the site and build it, on WordPress, Shopify, Squarespace, Wix, Webflow or custom code. I also set up the basics for Google so people in ${c.name} can find you.` },
    { question: `How much does website design cost in ${c.name}?`, answer: `A starter website is ${price("starter-website")}, a business website is ${price("business-website")}, an online store is ${price("online-store")} and a redesign is ${price("website-redesign")}. Every price is on the pricing page, and all plans are up for negotiation.` },
    { question: `Can we meet in person in ${c.name}?`, answer: `Yes. I'm based in Marlboro, so ${c.name} is a drive away. We can also do everything by phone and email.` },
    { question: "How do I get a quote for a website?", answer: `Call ${PHONE} or fill out the quote form with what you need. I'll get back to you with a straight price, usually within a day.` },
  ];
  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: `Web Design in ${c.name}, NJ`,
            serviceType: "Web design",
            url: `${SITE_URL}/locations/${slug}`,
            provider: { "@type": "LocalBusiness", "@id": `${SITE_URL}/#business`, name: BRAND, telephone: "+17325338578" },
            areaServed: [{ "@type": "AdministrativeArea", name: `${c.name}, NJ` }, ...towns.map((t) => ({ "@type": "City", name: `${t.name}, NJ` }))],
          },
          faqSchema(faqs),
        ]}
      />
      <Breadcrumbs items={[{ name: "Locations", href: "/locations" }, { name: c.name }]} />
      <PageHead small={`${towns.length} towns`} title={<>Web design in <span className="serif">{c.name.replace(" County", "")}</span> County</>} intro={c.intro}>
        <Buttons center />
      </PageHead>
      <section className="pb-20 md:pb-28">
        <Wrap>
          {/* No fade-in here: this list is on the first screen, and hiding it until scripts run slowed the page */}
          <ul className="grid border-t border-ink/15 sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3">
            {towns.map((t) => (
              <li key={t.slug} className="border-b border-ink/15">
                <Link href={`/locations/${t.slug}`} className="group block py-5">
                  <span className="block text-2xl font-semibold tracking-tight transition-transform duration-500 group-hover:translate-x-2">{t.name}</span>
                  {t.includes?.length ? <span className="mt-0.5 block text-[14px] text-ink-3">and {t.includes.join(", ")}</span> : null}
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-10 text-center text-lg text-ink-2">
            Don&apos;t see your town? I work with businesses anywhere. <TextLink href="/contact">Get a free quote</TextLink>.
          </p>
        </Wrap>
      </section>

      {c.body?.length ? (
        <section className="py-12 md:py-20">
          <Wrap className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
            <Reveal className="lg:sticky lg:top-28 lg:self-start">
              <H2>Website design and development in <span className="serif">{c.name}.</span></H2>
            </Reveal>
            <div className="space-y-5 text-lg leading-relaxed text-ink-2">
              {c.body.map((p) => <p key={p.slice(0, 30)}>{p}</p>)}
            </div>
          </Wrap>
        </section>
      ) : null}

      <section className="py-16 md:py-24">
        <Wrap>
          <Reveal className="mb-10"><H2>What I can do in {c.name}</H2></Reveal>
          <HoverList rows={SERVICES.map((s) => ({ title: s.name, text: s.short, href: `/services/${s.slug}`, image: s.image }))} />
        </Wrap>
      </section>

      <section className="py-16 md:py-24">
        <Wrap>
          <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <H2>A couple of sites I&apos;ve <span className="serif">built.</span></H2>
            <TextLink href="/portfolio">See all the work</TextLink>
          </Reveal>
          <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
            {work.map((p, i) => <Reveal key={p.url} delay={i * 0.12}><WorkCard project={p} /></Reveal>)}
          </div>
        </Wrap>
      </section>

      <FaqList title={`${c.name} questions`} items={faqs} />

      <ClosingCTA title={`Need a website in ${c.name}?`} />
    </>
  );
}
