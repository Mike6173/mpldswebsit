import type { Metadata } from "next";
import Link from "next/link";
import { PageTop, Breadcrumbs, ClosingCTA, Wrap } from "@/components/blocks";
import { getMarkdownPosts } from "@/lib/blog";

export const metadata: Metadata = {
  title: "Guides: Websites, Google, Social Media & AI",
  description:
    "Plain-English guides for small business owners on websites, showing up on Google, social media and AI. From Mike Lopez in Marlboro, NJ.",
  alternates: { canonical: "/blog" },
};

export default function BlogPage() {
  const posts = getMarkdownPosts();
  return (
    <>
      <Breadcrumbs items={[{ name: "Guides" }]} />
      <PageTop title="Guides" intro="Short, plain-English answers to the questions business owners ask me most." />
      <section className="py-14 px-4 bg-white">
        <Wrap className="max-w-4xl">
          <ul className="border-t-2 border-navy">
            {posts.map((p) => (
              <li key={p.slug} className="border-b border-gray-300 py-6">
                <p className="text-sm text-gray-600">{p.category} · {p.readTime}</p>
                <h2 className="mt-1 text-2xl font-extrabold text-navy">
                  <Link href={`/blog/${p.slug}`} className="hover:text-accent-dark">{p.title}</Link>
                </h2>
                <p className="mt-2 text-gray-700">{p.excerpt}</p>
              </li>
            ))}
          </ul>
        </Wrap>
      </section>
      <ClosingCTA />
    </>
  );
}
