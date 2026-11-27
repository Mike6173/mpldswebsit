import type { Metadata } from "next";
import { PageHead, Breadcrumbs } from "@/components/blocks";
import { NewsletterForm } from "@/components/quote-form";

export const metadata: Metadata = {
  title: "Newsletter",
  description:
    "Short, useful tips on websites, social media and AI for small business owners. From Mike at MPL Digital Services in Marlboro, NJ.",
  alternates: { canonical: "/newsletter" },
};

export default function NewsletterPage() {
  return (
    <div className="pb-24">
      <Breadcrumbs items={[{ name: "Newsletter" }]} />
      <PageHead
        title={<>Short tips. <span className="serif">Once in a while.</span></>}
        intro="Quick, useful stuff about websites, social media and AI for people who run a business. No spam, and you can leave whenever you want."
      >
        <div className="mx-auto flex max-w-lg justify-center">
          <NewsletterForm />
        </div>
      </PageHead>
    </div>
  );
}
