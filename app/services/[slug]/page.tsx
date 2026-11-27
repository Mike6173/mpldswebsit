import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Hero, Breadcrumbs, H2, SpecList, ClosingCTA, FaqList, JsonLd, faqSchema, Wrap, WorkShot } from "@/components/blocks";
import { SERVICES, getService } from "@/lib/services";
import { TOWNS } from "@/lib/town-data";
import { getMarkdownPosts } from "@/lib/blog";
import { SITE_URL, BRAND, PLATFORMS, SERVICE_PROJECTS, ECOMMERCE_PROJECTS, TOWN, STATE, COUNTY } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) return {};
  return {
    title: s.seoTitle,
    description: s.seoDescription,
    alternates: { canonical: `/services/${slug}` },
    openGraph: { title: s.seoTitle, description: s.seoDescription, url: `${SITE_URL}/services/${slug}` },
  };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = getService(slug);
  if (!s) notFound();
  const guide = s.guide ? getMarkdownPosts().find((p) => p.slug === s.guide) : undefined;
  const others = SERVICES.filter((x) => x.slug !== slug);

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Service",
            name: s.name,
            description: s.short,
            url: `${SITE_URL}/services/${slug}`,
            provider: { "@type": "LocalBusiness", "@id": `${SITE_URL}/#business`, name: BRAND, telephone: "+17325338578" },
            areaServed: [`${TOWN}, ${STATE}`, `${COUNTY}, ${STATE}`, ...TOWNS.filter((t) => t.slug !== "marlboro-nj").map((t) => `${t.name}, ${STATE}`)],
          },
          faqSchema(s.faq),
        ]}
      />
      <Breadcrumbs items={[{ name: "Services", href: "/services" }, { name: s.name }]} />
      <Hero title={s.h1} subtitle={s.intro} images={[s.image]} imageAlt={s.imageAlt} />

      <section className="py-16 px-4 bg-white">
        <Wrap className="max-w-5xl">
          <H2>{s.getTitle}</H2>
          <SpecList rows={s.get} />
        </Wrap>
      </section>

      {slug === "web-design" && (
        <>
          <section className="py-16 px-4 bg-paper">
            <Wrap className="max-w-5xl">
              <H2>I can build on pretty much anything</H2>
              <p className="mt-3 text-lg text-gray-700">Already have a site on one of these? I can often fix it up instead of starting over.</p>
              <SpecList rows={PLATFORMS.map((p) => ({ term: p.name, detail: p.note }))} />
              {guide && (
                <p className="mt-6 text-gray-700">
                  Not sure which one fits? Read <Link href={`/blog/${guide.slug}`} className="font-semibold text-accent-dark hover:underline">{guide.title}</Link>.
                </p>
              )}
            </Wrap>
          </section>
          <section className="py-16 px-4 bg-white">
            <Wrap>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <H2>Sites I&apos;ve built</H2>
                <Link href="/portfolio" className="font-semibold text-accent-dark hover:underline">See the full portfolio</Link>
              </div>
              <div className="mt-8 grid gap-x-8 gap-y-10 md:grid-cols-2">
                <WorkShot project={SERVICE_PROJECTS[1]} />
                <WorkShot project={ECOMMERCE_PROJECTS[0]} />
              </div>
            </Wrap>
          </section>
        </>
      )}

      <FaqList title={`${s.name} questions`} items={s.faq} />

      <section className="py-14 px-4 bg-white">
        <Wrap className="max-w-5xl">
          <H2>Also good to know</H2>
          <dl className="mt-6 border-t border-gray-300">
            <div className="grid sm:grid-cols-[220px_1fr] gap-2 py-4 border-b border-gray-300">
              <dt className="font-semibold text-navy">Other services</dt>
              <dd className="flex flex-wrap gap-x-5 gap-y-1">
                {others.map((o) => <Link key={o.slug} href={`/services/${o.slug}`} className="text-accent-dark hover:underline">{o.name}</Link>)}
              </dd>
            </div>
            <div className="grid sm:grid-cols-[220px_1fr] gap-2 py-4 border-b border-gray-300">
              <dt className="font-semibold text-navy">Areas I serve</dt>
              <dd className="flex flex-wrap gap-x-5 gap-y-1">
                {TOWNS.map((t) => <Link key={t.slug} href={`/locations/${t.slug}`} className="text-accent-dark hover:underline">{t.name}</Link>)}
              </dd>
            </div>
            {guide && (
              <div className="grid sm:grid-cols-[220px_1fr] gap-2 py-4 border-b border-gray-300">
                <dt className="font-semibold text-navy">Guide</dt>
                <dd><Link href={`/blog/${guide.slug}`} className="text-accent-dark hover:underline">{guide.title}</Link></dd>
              </div>
            )}
          </dl>
        </Wrap>
      </section>

      <ClosingCTA />
    </>
  );
}
