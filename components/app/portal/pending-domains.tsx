import { requireClient } from "@/lib/app/auth";
import { listDomainRequests } from "@/lib/app/data/clients";

/** Websites this login asked to add that Mike hasn't approved yet */
export async function PendingDomains() {
  const viewer = await requireClient();
  const pending = await listDomainRequests(viewer);
  if (pending.length === 0) return null;
  return (
    <div className="mt-8">
      <h2 className="text-[17px] font-medium">Waiting for Mike</h2>
      <ul className="mt-3 border-t border-line">
        {pending.map((r) => (
          <li key={r.id} className="border-b border-line py-3 text-[17px]">
            {r.domain}
            <span className="ml-3 text-[14px] text-ink-3">Mike will connect it, usually within a day</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
