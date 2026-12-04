import Link from "next/link";
import { PageHead, Buttons } from "@/components/blocks";
import { SiteChrome } from "@/components/site-chrome";

export default function NotFound() {
  // Unknown URLs render here, outside app/(site), so add the site header and footer
  return (
    <SiteChrome>
    <div className="pb-24">
      <PageHead
        title={<>This page doesn&apos;t <span className="serif">exist.</span></>}
        intro={<>It might have moved. Try the <Link href="/" className="underline underline-offset-4">home page</Link>, or just call and tell me what you were looking for.</>}
      >
        <Buttons center />
      </PageHead>
    </div>
    </SiteChrome>
  );
}
