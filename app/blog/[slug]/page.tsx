import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs, ClosingCTA, JsonLd, PhoneIcon } from "@/components/blocks";
import { getMarkdownPosts } from "@/lib/blog";
import { getService } from "@/lib/services";
import { TOWNS } from "@/lib/town-data";
import { SITE_URL, BRAND, OWNER, PHONE, PHONE_HREF } from "@/lib/site";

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
  const more = posts.filter((p) => p.slug !== slug).slice(0, 4);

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
      <article className="py-12 sm:py-16 px-4 bg-white">
        <div className="max-w-3xl mx-auto">
          <p className="text-sm text-gray-600">
            {post.category} · {post.updatedIso ? `Updated ${new Date(`${post.updatedIso}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}` : post.date} · {post.readTime}
          </p>
          <h1 className="mt-3 text-4xl sm:text-5xl font-extrabold text-navy leading-tight text-balance">{post.title}</h1>
          <p className="mt-6 border-y border-gray-300 py-4 text-sm text-gray-700">
            By <Link href="/about" className="font-semibold text-navy hover:underline">{OWNER}</Link>, web designer and tech consultant in Marlboro, NJ
          </p>
          <div className="article mt-8" dangerouslySetInnerHTML={{ __html: post.html }} />

          {post.faq.length > 0 && (
            <section className="mt-12">
              <h2 className="text-2xl font-extrabold text-navy">Quick answers</h2>
              <dl className="mt-4 border-t-2 border-navy">
                {post.faq.map((f) => (
                  <div key={f.q} className="py-4 border-b border-gray-300">
                    <dt className="font-semibold text-navy">{f.q}</dt>
                    <dd className="mt-1 text-gray-700">{f.a}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          <aside className="mt-12 bg-navy text-white p-6 sm:p-8">
            <p className="font-heading text-2xl font-extrabold">Want help with this?</p>
            <p className="mt-2 text-white/85">
              {service ? <>See <Link href={`/services/${service.slug}`} className="underline font-semibold">{service.name.toLowerCase()}</Link>, or just call. </> : "Just call. "}
              I&apos;m Mike, based in Marlboro, NJ.
            </p>
            <a href={PHONE_HREF} className="mt-5 inline-flex items-center gap-2 bg-accent hover:bg-accent-dark font-bold px-6 py-3.5 text-lg"><PhoneIcon /> Call {PHONE}</a>
          </aside>

          {more.length > 0 && (
            <section className="mt-12">
              <h2 className="text-2xl font-extrabold text-navy">More guides</h2>
              <ul className="mt-4 border-t-2 border-navy">
                {more.map((p) => (
                  <li key={p.slug} className="border-b border-gray-300">
                    <Link href={`/blog/${p.slug}`} className="block py-3 font-semibold text-accent-dark hover:underline">{p.title}</Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <p className="mt-6 text-gray-700">
            Working with businesses in{" "}
            {TOWNS.slice(0, 5).map((t, i) => (
              <span key={t.slug}>
                <Link href={`/locations/${t.slug}`} className="text-accent-dark font-semibold hover:underline">{t.name}</Link>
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
