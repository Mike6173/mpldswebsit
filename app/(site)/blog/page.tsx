import type { Metadata } from "next";
import Link from "next/link";
import { Wrap, PageHead, Breadcrumbs, ClosingCTA } from "@/components/blocks";
import { Reveal } from "@/components/motion";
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
      <PageHead title={<>Guides, in <span className="serif">plain English.</span></>} intro="Short answers to the questions business owners ask me most." />
      <section className="pb-24">
        <Wrap className="grid gap-5 md:grid-cols-2">
          {posts.map((p, i) => (
            <Reveal key={p.slug} delay={(i % 2) * 0.1}>
              <Link href={`/blog/${p.slug}`} className="group flex h-full flex-col justify-between rounded-[28px] bg-white p-8 transition-transform duration-500 hover:-translate-y-1.5 md:p-10">
                <div>
                  <p className="text-[13px] text-ink-3">{p.category} · {p.readTime}</p>
                  <h2 className="mt-5 text-[clamp(1.6rem,2.6vw,2.2rem)] leading-tight">{p.title}</h2>
                </div>
                <p className="mt-8 text-[16px] leading-relaxed text-ink-2">{p.excerpt}</p>
              </Link>
            </Reveal>
          ))}
        </Wrap>
      </section>
      <ClosingCTA />
    </>
  );
}
