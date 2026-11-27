import Link from "next/link";
import { PageTop, CallButtons } from "@/components/blocks";

export default function NotFound() {
  return (
    <>
      <PageTop
        title="This page doesn't exist"
        intro={<>It might have moved. Try the <Link href="/" className="underline">home page</Link>, or just call and tell me what you were looking for.</>}
      >
        <CallButtons />
      </PageTop>
    </>
  );
}
