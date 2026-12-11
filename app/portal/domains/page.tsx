import { requireClient } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";
import { AddDomainForm } from "@/components/app/portal/add-domain";
import { PendingDomains } from "@/components/app/portal/pending-domains";

export const metadata = { title: "Your websites" };

export default async function PortalDomains() {
  const viewer = await requireClient();
  const mine = await listClients(viewer);
  return (
    <div className="max-w-2xl">
      <h1 className="text-[clamp(2rem,5vw,3.25rem)]">
        Your <span className="serif">websites</span>
      </h1>
      {mine.length > 0 && (
        <ul className="mt-8 border-t border-line">
          {mine.map((c) => (
            <li key={c.id} className="border-b border-line py-3 text-[17px]">
              {c.website_url?.replace(/^https?:\/\//, "") ?? c.name}
              {c.name !== c.website_url?.replace(/^https?:\/\//, "") && <span className="ml-3 text-[14px] text-ink-3">{c.name}</span>}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-8">
        <AddDomainForm />
      </div>
      <PendingDomains />
    </div>
  );
}
