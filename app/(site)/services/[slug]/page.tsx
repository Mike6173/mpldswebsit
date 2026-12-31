import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Wrap, H2, PageHead, Breadcrumbs, Buttons, SpecList, WorkCard, ClosingCTA, FaqList, JsonLd, faqSchema, TextLink } from "@/components/blocks";
import { Reveal, Frame, Marquee } from "@/components/motion";
import { SERVICES, ALL_SERVICE_PAGES, getService, focusFor } from "@/lib/services";
import { TOWNS } from "@/lib/town-data";
import { SOCIAL_INDUSTRIES } from "@/lib/industries";
import { getMarkdownPosts } from "@/lib/blog";
import { SITE_URL, BRAND, PLATFORMS, SERVICE_PROJECTS, ECOMMERCE_PROJECTS, TOWN, STATE, COUNTY } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return ALL_SERVICE_PAGES.map((s) => ({ slug: s.slug }));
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
  const parent = s.parent ? getService(s.parent) : undefined;
  const others = SERVICES.filter((x) => x.slug !== slug);
  // Main service pages list their focus pages; focus pages list their siblings
  const related = focusFor(s.parent ?? slug).filter((x) => x.slug !== slug);
  const isWeb = slug === "web-design" || s.parent === "web-design";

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
      <Breadcrumbs items={[{ name: "Services", href: "/services" }, ...(parent ? [{ name: parent.name, href: `/services/${parent.slug}` }] : []), { name: s.name }]} />
      <PageHead small={parent ? s.name : `${s.name} · ${TOWN}, ${STATE}`} title={s.h1} intro={s.intro}>
        <Buttons center />
      </PageHead>

      <section className="px-3 md:px-5">
        <Reveal>
          <figure className="rounded-[32px] bg-[#e9e9e6] px-4 pt-10 pb-8 sm:px-10 md:pt-16">
            <div className="mx-auto max-w-4xl">
              <Frame src={s.image} alt={s.imageAlt} host={s.imageHost} priority />
            </div>
            <figcaption className="mt-5 text-center text-[14px] text-ink-3">{s.imageCaption}</figcaption>
          </figure>
        </Reveal>
      </section>

      <section className="py-20 md:py-28">
        <Wrap className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <Reveal className="lg:sticky lg:top-28 lg:self-start">
            <H2>{s.getTitle}.</H2>
          </Reveal>
          <SpecList rows={s.get} cols="md:grid-cols-[240px_1fr]" />
        </Wrap>
      </section>

      {s.more && (
        <section className="py-16 md:py-24">
          <Wrap className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
            <Reveal className="lg:sticky lg:top-28 lg:self-start">
              <H2>{s.more.title}.</H2>
              <p className="mt-5 max-w-sm text-lg leading-relaxed text-ink-2">
                {s.parent === "tech-consulting" ? (
                  <>For more ideas, read <TextLink href="/blog/ai-for-small-business">how small businesses use AI</TextLink>.</>
                ) : (
                  <>For yearly totals with hosting and a domain, read <TextLink href="/blog/how-much-does-a-small-business-website-cost">what a small business website costs</TextLink>.</>
                )}
              </p>
            </Reveal>
            <SpecList rows={s.more.rows} cols="md:grid-cols-[240px_1fr]" />
          </Wrap>
        </section>
      )}

      {related.length > 0 && (
        <section className="py-16 md:py-24">
          <Wrap className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
            <Reveal className="lg:sticky lg:top-28 lg:self-start">
              <H2>{parent ? "Related help." : "More specific help."}</H2>
            </Reveal>
            <Reveal>
              <ul className="border-t border-ink/15">
                {related.map((r) => (
                  <li key={r.slug} className="border-b border-ink/15">
                    <Link href={`/services/${r.slug}`} className="group grid gap-1 py-6 md:grid-cols-[240px_1fr] md:gap-6">
                      <span className="text-xl font-semibold tracking-tight transition-transform duration-500 group-hover:translate-x-1.5">{r.name}</span>
                      <span className="text-[17px] leading-relaxed text-ink-2">{r.short}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </Wrap>
        </section>
      )}

      {slug === "social-media" && (
        <section className="py-16 md:py-24">
          <Wrap className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
            <Reveal className="lg:sticky lg:top-28 lg:self-start">
              <H2>Social media by trade.</H2>
              <p className="mt-5 max-w-sm text-lg leading-relaxed text-ink-2">What to post depends on the work you do. Pick yours.</p>
            </Reveal>
            <Reveal>
              <ul className="border-t border-ink/15">
                {SOCIAL_INDUSTRIES.map((i) => (
                  <li key={i.slug} className="border-b border-ink/15">
                    <Link href={`/services/social-media/${i.slug}`} className="group grid gap-1 py-6 md:grid-cols-[240px_1fr] md:gap-6">
                      <span className="text-xl font-semibold tracking-tight transition-transform duration-500 group-hover:translate-x-1.5">{i.trade}</span>
                      <span className="text-[17px] leading-relaxed text-ink-2">{i.social!.intro}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </Wrap>
        </section>
      )}

      {slug === "web-design" && (
        <>
          <section className="py-10 md:py-14">
            <Reveal><p className="mb-6 text-center text-[15px] text-ink-3">I can build on pretty much anything</p></Reveal>
            <Marquee items={PLATFORMS.map((p) => p.name)} />
          </section>
          <section className="py-16 md:py-24">
            <Wrap className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
              <Reveal className="lg:sticky lg:top-28 lg:self-start">
                <H2>Which platform?</H2>
                <p className="mt-5 max-w-sm text-lg leading-relaxed text-ink-2">Already have a site on one of these? I can often fix it up instead of starting over.</p>
                {guide && <p className="mt-5"><TextLink href={`/blog/${guide.slug}`}>Read the guide: picking a platform</TextLink></p>}
              </Reveal>
              <SpecList rows={PLATFORMS.map((p) => ({ term: p.name, detail: p.note }))} cols="md:grid-cols-[240px_1fr]" />
            </Wrap>
          </section>
        </>
      )}
      {isWeb && (
          <section className="py-16 md:py-24">
            <Wrap>
              <Reveal className="mb-12 flex flex-wrap items-end justify-between gap-6">
                <H2>Sites I&apos;ve <span className="serif">built.</span></H2>
                <TextLink href="/portfolio">See all the work</TextLink>
              </Reveal>
              <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
                <Reveal><WorkCard project={SERVICE_PROJECTS[1]} /></Reveal>
                <Reveal delay={0.12}><WorkCard project={ECOMMERCE_PROJECTS[0]} /></Reveal>
              </div>
            </Wrap>
          </section>
      )}

      <FaqList title={`${s.name} questions`} items={s.faq} />

      <section className="pb-20 md:pb-28">
        <Wrap className="grid gap-12 md:grid-cols-2">
          <Reveal>
            <p className="text-[15px] text-ink-3">Other services</p>
            <ul className="mt-4 border-t border-ink/15">
              {others.map((o) => (
                <li key={o.slug} className="border-b border-ink/15">
                  <Link href={`/services/${o.slug}`} className="group block py-5 text-3xl font-semibold tracking-tight">
                    <span className="inline-block transition-transform duration-500 group-hover:translate-x-2">{o.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="text-[15px] text-ink-3">Areas I serve</p>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 border-t border-ink/15">
              {TOWNS.map((t) => (
                <li key={t.slug} className="border-b border-ink/15">
                  <Link href={`/locations/${t.slug}`} className="block py-3 text-[17px] text-ink-2 hover:text-ink">{t.name}</Link>
                </li>
              ))}
            </ul>
            {guide && <p className="mt-6 text-ink-2">Guide: <TextLink href={`/blog/${guide.slug}`}>{guide.title}</TextLink></p>}
          </Reveal>
        </Wrap>
      </section>

      <ClosingCTA />
    </>
  );
}
