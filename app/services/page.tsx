import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { PageTop, Breadcrumbs, H2, ClosingCTA, Wrap, CallButtons } from "@/components/blocks";
import { SERVICES } from "@/lib/services";

export const metadata: Metadata = {
  title: "Services: Websites, Social Media & AI in Marlboro, NJ",
  description:
    "Website and app development, social media posting and automation, and tech and AI consulting for small businesses in Marlboro, NJ. Video editing coming soon.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: "Services" }]} />
      <PageTop
        title="What I can do for you"
        intro="Most people come to me with a problem, not a service in mind. That's fine. Tell me what's going on and I'll tell you what makes sense."
      >
        <CallButtons />
      </PageTop>

      <section className="py-16 px-4 bg-white">
        <Wrap>
          <div className="border-t-2 border-navy">
            {SERVICES.map((s) => (
              <article key={s.slug} className="grid gap-6 py-8 border-b border-gray-300 md:grid-cols-[1fr_1.3fr] md:gap-10 items-center">
                <Link href={`/services/${s.slug}`} className="relative block aspect-[16/10] border border-gray-300 overflow-hidden">
                  <Image src={s.image} alt={s.imageAlt} fill sizes="(max-width: 768px) 100vw, 40vw" className="object-cover object-top" />
                </Link>
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-navy">
                    <Link href={`/services/${s.slug}`} className="hover:text-accent-dark">{s.name}</Link>
                  </h2>
                  <p className="mt-3 text-lg text-gray-700">{s.short}</p>
                  <ul className="mt-4 grid gap-1 text-gray-700">
                    {s.get.slice(0, 3).map((g) => <li key={g.term}><span className="font-semibold text-navy">{g.term}.</span> {g.detail}</li>)}
                  </ul>
                  <p className="mt-4"><Link href={`/services/${s.slug}`} className="font-semibold text-accent-dark hover:underline">{s.name} details</Link></p>
                </div>
              </article>
            ))}
            <article className="grid gap-2 py-8 border-b border-gray-300 md:grid-cols-[1fr_1.3fr] md:gap-10">
              <p className="font-heading text-2xl sm:text-3xl font-extrabold text-gray-400">Video Editing</p>
              <p className="text-lg text-gray-500">Short clips, reels and promo videos for your business. Coming soon.</p>
            </article>
          </div>
          <div className="mt-12">
            <H2>Not sure which one you need?</H2>
            <p className="mt-3 text-lg text-gray-700 max-w-2xl">Call and tell me what&apos;s going on. If I&apos;m not the right fit, I&apos;ll say so.</p>
            <CallButtons dark={false} className="mt-6" />
          </div>
        </Wrap>
      </section>
      <ClosingCTA />
    </>
  );
}
