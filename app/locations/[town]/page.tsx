import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Hero, Breadcrumbs, H2, SpecList, ClosingCTA, FaqList, JsonLd, faqSchema, Wrap } from "@/components/blocks";
import { TOWNS, getTown } from "@/lib/town-data";
import { SERVICES } from "@/lib/services";
import { getMarkdownPosts } from "@/lib/blog";
import { SITE_URL, BRAND, PHONE, STATE, SERVICE_PROJECTS, ECOMMERCE_PROJECTS } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return TOWNS.map((t) => ({ town: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ town: string }> }): Promise<Metadata> {
  const { town } = await params;
  const t = getTown(town);
  if (!t) return {};
  // Titles past about 60 characters get cut (the layout adds " | MPLDS")
  const title = t.seoTitle ?? `Web Design in ${t.name}, ${STATE} | Websites & SEO`;
  const description =
    t.seoDescription ??
    [
      `Web design, SEO and social media for businesses in ${t.name}${t.includes?.length ? ` and ${t.includes[0]}` : ""}, NJ, by Mike Lopez in nearby Marlboro. Call ${PHONE}.`,
      `Web design and SEO for ${t.name}, NJ businesses by Mike Lopez in Marlboro. Call ${PHONE}.`,
    ].find((x) => x.length <= 160)!;
  return { title, description, alternates: { canonical: `/locations/${town}` }, openGraph: { title, description, url: `${SITE_URL}/locations/${town}` } };
}

export default async function TownPage({ params }: { params: Promise<{ town: string }> }) {
  const { town } = await params;
  const t = getTown(town);
  if (!t) notFound();
  const place = `${t.name}, ${STATE}`;
  const nearby = t.nearby.map(getTown).filter((x) => x !== undefined);
  const guides = getMarkdownPosts().slice(0, 3);
  const images = [SERVICE_PROJECTS, ECOMMERCE_PROJECTS].flat().map((p) => p.image);
  const image = images[TOWNS.findIndex((x) => x.slug === town) % images.length];
  const faqs = [
    t.faq,
    { question: `Can we meet in person in ${t.name}?`, answer: `Yes. I'm based in Marlboro, so ${t.name} is a short drive. We can also do everything by phone and email.` },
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
      <Breadcrumbs items={[{ name: "Areas I serve", href: "/locations" }, { name: t.name }]} />
      <Hero
        title={`Web design in ${place}`}
        subtitle={t.intro[0]}
        images={[image]}
        lead={t.includes?.length ? `Also covering ${t.includes.join(", ")}` : `Serving ${t.name} and ${t.county}`}
      />

      <section className="py-16 px-4 bg-white">
        <Wrap className="max-w-5xl">
          <H2>Websites and social media for {t.name} businesses</H2>
          <div className="mt-5 space-y-4 text-lg leading-relaxed text-gray-700 max-w-[70ch]">
            {t.intro.slice(1).map((p) => <p key={p.slice(0, 30)}>{p}</p>)}
          </div>
          <SpecList rows={t.notes} />
        </Wrap>
      </section>

      <section className="py-16 px-4 bg-paper">
        <Wrap className="max-w-5xl">
          <H2>What I can do for you in {t.name}</H2>
          <SpecList
            rows={SERVICES.map((s) => ({
              term: s.name,
              detail: <>{s.short} <Link href={`/services/${s.slug}`} className="font-semibold text-accent-dark hover:underline">{s.name} details</Link></>,
            }))}
          />
          <p className="mt-6 text-gray-700">
            See real sites in the <Link href="/portfolio" className="font-semibold text-accent-dark hover:underline">website portfolio</Link>.
          </p>
        </Wrap>
      </section>

      <FaqList title={`${t.name} questions`} items={faqs} bg="bg-white" />

      <section className="py-14 px-4 bg-paper">
        <Wrap className="max-w-5xl">
          <H2>Also serving near {t.name}</H2>
          <dl className="mt-6 border-t border-gray-300">
            <div className="grid sm:grid-cols-[220px_1fr] gap-2 py-4 border-b border-gray-300">
              <dt className="font-semibold text-navy">Nearby towns</dt>
              <dd className="flex flex-wrap gap-x-5 gap-y-1">
                {nearby.map((n) => <Link key={n.slug} href={`/locations/${n.slug}`} className="text-accent-dark hover:underline">{n.name}</Link>)}
                <Link href="/locations" className="text-accent-dark hover:underline">All areas</Link>
              </dd>
            </div>
            <div className="grid sm:grid-cols-[220px_1fr] gap-2 py-4 border-b border-gray-300">
              <dt className="font-semibold text-navy">Guides</dt>
              <dd className="grid gap-1">
                {guides.map((g) => <Link key={g.slug} href={`/blog/${g.slug}`} className="text-accent-dark hover:underline">{g.title}</Link>)}
              </dd>
            </div>
          </dl>
        </Wrap>
      </section>

      <ClosingCTA title={`Need a website in ${t.name}?`} />
    </>
  );
}
