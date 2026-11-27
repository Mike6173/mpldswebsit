import type { Metadata } from "next";
import { PageTop, Breadcrumbs, SpecList, Wrap, PhoneIcon } from "@/components/blocks";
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
      <PageTop title="Get a free quote" intro="Call me, or fill out the form and tell me what you need. I'll get back to you with a price, usually within a day." />

      <section className="py-14 px-4 bg-white">
        <Wrap className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <a href={PHONE_HREF} className="flex items-center justify-center gap-2 bg-accent hover:bg-accent-dark text-white font-bold px-7 py-4 text-xl">
              <PhoneIcon className="w-6 h-6" /> Call {PHONE}
            </a>
            <SpecList
              cols="sm:grid-cols-[110px_1fr]"
              rows={[
                { term: "Phone", detail: <a href={PHONE_HREF} className="font-semibold text-accent-dark hover:underline">{PHONE}</a> },
                { term: "Email", detail: <a href={`mailto:${EMAIL}`} className="text-accent-dark hover:underline break-all">{EMAIL}</a> },
                { term: "Based in", detail: `${TOWN}, ${STATE}` },
                { term: "Serving", detail: `${COUNTY} in person, anywhere online` },
              ]}
            />
          </div>
          <div className="border-t-4 border-navy pt-6">
            <h2 className="text-2xl font-extrabold text-navy mb-6">Tell me about your business</h2>
            <QuoteForm />
          </div>
        </Wrap>
      </section>
    </>
  );
}
