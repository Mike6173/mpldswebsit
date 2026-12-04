import type { Metadata } from "next";
import { Wrap, Breadcrumbs, PhoneIcon } from "@/components/blocks";
import { Reveal } from "@/components/motion";
import { QuoteForm } from "@/components/quote-form";
import { PHONE, PHONE_HREF, EMAIL, TOWN, STATE, COUNTY } from "@/lib/site";

export const metadata: Metadata = {
  title: "Get a Free Quote | Web Design in Marlboro, NJ",
  description:
    "Get a free quote for a website, app, social media or AI help in Marlboro, NJ. Call (732) 533-8578 or fill out the form. Mike usually replies within a day.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: "Contact" }]} />
      <section className="pb-20 pt-10 md:pb-28 md:pt-16">
        <Wrap className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:gap-16">
          <div className="anim-rise">
            <h1 className="text-[clamp(2.8rem,7vw,5.5rem)]">Get a free <span className="serif">quote.</span></h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-ink-2">
              Call me, or fill out the form and tell me what you need. I&apos;ll get back to you with a price, usually within a day.
            </p>
            <a href={PHONE_HREF} className="mt-10 inline-flex items-center gap-3 rounded-full bg-ink px-7 py-4 text-lg font-medium text-white transition-transform duration-300 hover:-translate-y-0.5">
              <PhoneIcon className="h-5 w-5" /> Call {PHONE}
            </a>
            <dl className="mt-12 border-t border-ink/15 text-[16px]">
              {[
                ["Email", <a key="e" href={`mailto:${EMAIL}`} className="break-all text-ink underline decoration-ink/30 underline-offset-4">{EMAIL}</a>],
                ["Based in", `${TOWN}, ${STATE}`],
                ["Serving", `${COUNTY} in person, anywhere online`],
              ].map(([k, v]) => (
                <div key={String(k)} className="grid grid-cols-[110px_1fr] gap-4 border-b border-ink/15 py-4">
                  <dt className="text-ink-3">{k}</dt>
                  <dd className="text-ink-2">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
          <Reveal delay={0.1}>
            <div className="rounded-[32px] bg-white p-6 md:p-10">
              <h2 className="mb-7 text-3xl">Tell me about your business</h2>
              <QuoteForm />
            </div>
          </Reveal>
        </Wrap>
      </section>
    </>
  );
}
