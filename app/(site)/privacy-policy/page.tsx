import type { Metadata } from "next";
import { PageHead, Breadcrumbs, Wrap } from "@/components/blocks";
import { BRAND, EMAIL, PHONE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${BRAND} handles information from this website: the quote form, newsletter signups and simple visit statistics.`,
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPage() {
  return (
    <>
      <Breadcrumbs items={[{ name: "Privacy policy" }]} />
      <PageHead title="Privacy policy" intro="Short version: I only use your info to answer you. I don't sell it." />
      <section className="pb-24">
        <Wrap className="max-w-3xl article rounded-[28px] bg-white p-8 md:p-12">
          <h2>What this site collects</h2>
          <p>When you fill out the quote form or the newsletter form, the info you type (like your name, email, phone and message) is sent to my email through Formspree, a form service.</p>
          <p>The site also counts visits in a simple way: which pages are viewed, where visitors came from (for example Google), the general city based on the network, the type of device, and taps on the phone number or email links. It does not store your IP address. A daily-changing code is used to count unique visitors. The site also uses Vercel Web Analytics, which does not use cookies.</p>
          <h2>How it&apos;s used</h2>
          <p>Form info is used to answer you and, if you signed up, to send the newsletter. Visit counts are used to see what&apos;s working on the site.</p>
          <h2>Sharing</h2>
          <p>I don&apos;t sell or rent your information. It&apos;s only shared with the services that run this site (hosting, forms and analytics) so they can do their job.</p>
          <h2>Your choices</h2>
          <p>Want your info removed, or off the newsletter? Email {EMAIL} or call {PHONE}.</p>
          <p>Last updated November 26, 2026.</p>
        </Wrap>
      </section>
    </>
  );
}
