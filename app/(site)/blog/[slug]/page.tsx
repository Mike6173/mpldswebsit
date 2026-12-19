import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, ClosingCTA, JsonLd, Buttons } from "@/components/blocks";
import { Reveal } from "@/components/motion";
import { getMarkdownPosts } from "@/lib/blog";
import { getService } from "@/lib/services";
import { TOWNS } from "@/lib/town-data";
import { SITE_URL, BRAND, OWNER } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getMarkdownPosts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getMarkdownPosts().find((p) => p.slug === slug);
  if (!post) return {};
  const url = `${SITE_URL}/blog/${slug}`;
  return {
    title: { absolute: post.title.length <= 60 ? post.title : `${post.title.slice(0, 57).replace(/\s+\S*$/, "")}...` },
    description: post.excerpt,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: { type: "article", title: post.title, description: post.excerpt, url, publishedTime: post.isoDate, modifiedTime: post.updatedIso ?? post.isoDate },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const posts = getMarkdownPosts();
  const post = posts.find((p) => p.slug === slug);
  if (!post) notFound();
  const url = `${SITE_URL}/blog/${slug}`;
  const service = post.service ? getService(post.service.replace("/services/", "")) : undefined;
  // Rotate through the list so every guide is linked from three others, not just the newest ones.
  const at = posts.indexOf(post);
  const more = [1, 2, 3].map((n) => posts[(at + n) % posts.length]).filter((p) => p.slug !== slug);

  const schemas: object[] = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: post.title,
      description: post.excerpt,
      datePublished: post.isoDate,
      dateModified: post.updatedIso ?? post.isoDate,
      mainEntityOfPage: url,
      image: `${SITE_URL}/opengraph-image`,
      author: { "@type": "Person", name: OWNER, url: `${SITE_URL}/about` },
      publisher: { "@type": "Organization", "@id": `${SITE_URL}/#business`, name: BRAND, logo: { "@type": "ImageObject", url: `${SITE_URL}/mplds.png` } },
    },
  ];
  if (post.faq.length) {
    schemas.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: post.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    });
  }

  return (
    <>
      <JsonLd data={schemas} />
      <Breadcrumbs items={[{ name: "Guides", href: "/blog" }, { name: post.title }]} />
      <article className="px-5 pb-20 pt-10 md:pt-16">
        <div className="mx-auto max-w-3xl">
          <Reveal y={16}>
            <p className="text-center text-[14px] text-ink-3">
              {post.category} · {post.updatedIso ? `Updated ${new Date(`${post.updatedIso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}` : post.date} · {post.readTime}
            </p>
            <h1 className="mt-5 text-center text-[clamp(2.2rem,5.5vw,4rem)] text-balance">{post.title}</h1>
            <p className="mt-6 text-center text-[15px] text-ink-2">
              By <Link href="/about" className="font-medium text-ink underline decoration-ink/30 underline-offset-4">{OWNER}</Link>, web designer in Marlboro, NJ
            </p>
          </Reveal>
          <div className="article mt-12 rounded-[28px] bg-white p-6 md:p-12" dangerouslySetInnerHTML={{ __html: post.html }} />

          {post.faq.length > 0 && (
            <section className="mt-14">
              <h2 className="text-3xl">Quick answers</h2>
              <dl className="mt-5 border-t border-ink/15">
                {post.faq.map((f) => (
                  <div key={f.q} className="border-b border-ink/15 py-5">
                    <dt className="text-lg font-semibold tracking-tight">{f.q}</dt>
                    <dd className="mt-1.5 text-ink-2">{f.a}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <aside className="mt-14 rounded-[28px] bg-night p-8 text-center text-white md:p-12">
            <p className="text-3xl font-semibold tracking-tight">Want help with this?</p>
            <p className="mx-auto mt-3 max-w-md text-white/70">
              {service ? <>See <Link href={`/services/${service.slug}`} className="underline underline-offset-4">{service.name.toLowerCase()}</Link>, or just call. </> : "Just call. "}
              I&apos;m Mike, based in Marlboro, NJ.
            </p>
            <Buttons dark center className="mt-7" />
          </aside>

          {more.length > 0 && (
            <section className="mt-14">
              <h2 className="text-3xl">More guides</h2>
              <ul className="mt-5 border-t border-ink/15">
                {more.map((p) => (
                  <li key={p.slug} className="border-b border-ink/15">
                    <Link href={`/blog/${p.slug}`} className="group block py-4 text-lg font-medium">
                      <span className="inline-block transition-transform duration-500 group-hover:translate-x-2">{p.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className="mt-8 text-ink-2">
            Working with businesses in{" "}
            {TOWNS.slice(0, 5).map((t, i) => (
              <span key={t.slug}>
                <Link href={`/locations/${t.slug}`} className="font-medium text-ink underline decoration-ink/30 underline-offset-4">{t.name}</Link>
                {i < 4 ? ", " : ""}
              </span>
            ))}{" "}
            and the rest of Monmouth County.
          </p>
        </div>
      </article>
      <ClosingCTA />
    </>
  );
}
