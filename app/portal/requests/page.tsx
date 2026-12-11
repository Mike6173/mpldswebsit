import Link from "next/link";
import { io } from "next/cache";
import { fmtNeedBy, nyToday } from "@/lib/app/format";
import { NewRequestForm } from "@/components/app/tickets/forms";
import { StatusText } from "@/components/app/tickets/thread";
import { requireClient } from "@/lib/app/auth";
import { getPortalClient } from "@/lib/app/data";
import { listTickets, STATUS_LABEL } from "@/lib/app/data/tickets";
import { fmtDay } from "@/lib/app/format";

export const metadata = { title: "Requests" };

export default async function RequestsPage() {
  const viewer = await requireClient();
  const [client, all] = await Promise.all([getPortalClient(viewer), listTickets(viewer)]);
  // Only the profile they're looking at
  const tickets = all.filter((t) => t.client_id === client?.id);
  const open = tickets.filter((t) => t.status !== "done");
  const done = tickets.filter((t) => t.status === "done");
  await io();
  const today = nyToday();

  return (
    <div>
      <h1 className="anim-rise max-w-3xl text-[clamp(2rem,5vw,3.25rem)] text-balance">
        Need something? <span className="serif">Ask</span> me here.
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-2">
        Changes to your website, your Google listing, anything. You&apos;ll get an email when I get it and another when it&apos;s done.
      </p>

      <div className="mt-12 grid gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-20">
        <section aria-labelledby="new-request" className="border-t border-ink/15 pt-8">
          <h2 id="new-request" className="text-[22px] font-semibold">
            New request
          </h2>
          <div className="mt-6">
            <NewRequestForm today={today} />
          </div>
        </section>

        <section aria-labelledby="your-requests" className="border-t border-ink/15 pt-8">
          <h2 id="your-requests" className="text-[22px] font-semibold">
            Your requests
          </h2>
          {tickets.length === 0 ? (
            <p className="mt-6 text-ink-2">Nothing yet. When you send one, it shows up here.</p>
          ) : (
            <>
              <RequestList title="In progress" items={open} />
              <RequestList title="Done" items={done} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}

function RequestList({ title, items }: { title: string; items: Awaited<ReturnType<typeof listTickets>> }) {
  if (!items.length) return null;
  return (
    <div className="mt-6">
      <h3 className="text-[15px] text-ink-3">{title}</h3>
      <ul className="mt-2 border-t border-line">
        {items.map((t) => (
          <li key={t.id} className="border-b border-line">
            <Link href={`/portal/requests/${t.id}`} className="group block py-4">
              <span className="block text-[17px] font-medium text-ink group-hover:text-accent">
                {t.title}
                {t.priority === "urgent" && t.status !== "done" && <span className="ml-2 text-[14px] font-medium text-bad">Urgent</span>}
              </span>
              <span className="mt-1 flex flex-wrap gap-x-4 text-[14px] text-ink-3">
                <StatusText status={t.status} label={STATUS_LABEL[t.status]} />
                <span>Sent {fmtDay(t.created_at)}</span>
                {t.due_date && t.status !== "done" && <span>{fmtNeedBy(t.due_date)}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
