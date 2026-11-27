import Link from "next/link";
import { PageHead, Buttons } from "@/components/blocks";

export default function NotFound() {
  return (
    <div className="pb-24">
      <PageHead
        title={<>This page doesn&apos;t <span className="serif">exist.</span></>}
        intro={<>It might have moved. Try the <Link href="/" className="underline underline-offset-4">home page</Link>, or just call and tell me what you were looking for.</>}
      >
        <Buttons center />
      </PageHead>
    </div>
  );
}
