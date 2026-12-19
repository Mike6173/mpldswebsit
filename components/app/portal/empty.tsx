import { AddDomainForm } from "@/components/app/portal/add-domain";
import { PendingDomains } from "@/components/app/portal/pending-domains";

/** A login with no website on it yet */
export function NoProfile({ name }: { name: string }) {
  return (
    <div className="max-w-2xl">
      <h1 className="text-[clamp(2rem,5vw,3.25rem)]">Hi{name ? ` ${name}` : ""}, welcome.</h1>
      <p className="mt-4 text-lg text-ink-2">Your account is set up. Mike approves new accounts and connects your website, usually within a day. To speed it up, tell him your website below.</p>
      <div className="mt-8">
        <AddDomainForm />
      </div>
      <PendingDomains />
    </div>
  );
}
