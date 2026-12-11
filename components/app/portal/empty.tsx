import { AddDomainForm } from "@/components/app/portal/add-domain";
import { PendingDomains } from "@/components/app/portal/pending-domains";

/** A login with no website on it yet */
export function NoProfile({ name }: { name: string }) {
  return (
    <div className="max-w-2xl">
      <h1 className="text-[clamp(2rem,5vw,3.25rem)]">Hi{name ? ` ${name}` : ""}, welcome.</h1>
      <p className="mt-4 text-lg text-ink-2">Add your business website to get started. Your Google numbers, leads and reviews show up here once Mike approves and connects it.</p>
      <div className="mt-8">
        <AddDomainForm />
      </div>
      <PendingDomains />
    </div>
  );
}
