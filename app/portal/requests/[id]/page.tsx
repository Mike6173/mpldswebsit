import Link from "next/link";
import { fmtNeedBy } from "@/lib/app/format";
import { notFound } from "next/navigation";
import { ClientReplyForm } from "@/components/app/tickets/forms";
import { StatusText, Thread } from "@/components/app/tickets/thread";
import { requireClient } from "@/lib/app/auth";
import { getTicket, STATUS_LABEL } from "@/lib/app/data/tickets";
import { fmtWhen } from "@/lib/app/format";

export const metadata = { title: "Request" };

export default async function RequestPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sent?: string }>;
}) {
  const viewer = await requireClient();
  const [{ id }, { sent }] = await Promise.all([params, searchParams]);
  const found = await getTicket(viewer, id);
  if (!found) notFound();
  const { ticket, messages } = found;

  return (
    <div className="max-w-3xl">
      <Link href="/portal/requests" className="text-[15px] text-ink-3 hover:text-ink">
        All requests
      </Link>
      {sent && (
        <p role="status" className="mt-6 border-l-2 border-good bg-good-soft px-4 py-3 text-[15px] text-good">
          Sent. I&apos;ve got it, and a confirmation is in your email.
        </p>
      )}
      <h1 className="mt-6 text-[clamp(1.8rem,4.5vw,2.75rem)] text-balance">{ticket.title}</h1>
      <p className="mt-3 flex flex-wrap gap-x-5 text-[15px] text-ink-3">
        <StatusText status={ticket.status} label={STATUS_LABEL[ticket.status]} />
        <span>Sent {fmtWhen(ticket.created_at)}</span>
        {ticket.priority === "urgent" && <span className="font-medium text-bad">Urgent</span>}
        {ticket.due_date && <span>{fmtNeedBy(ticket.due_date)}</span>}
      </p>

      {ticket.body && <p className="mt-8 whitespace-pre-wrap text-lg leading-relaxed text-ink-2">{ticket.body}</p>}

      <section aria-label="Messages" className="mt-10">
        <Thread messages={messages} />
      </section>

      <section className="mt-10">
        {ticket.status === "done" && (
          <p className="mb-6 text-ink-2">This one is done. If something&apos;s still not right, write below and I&apos;ll pick it back up.</p>
        )}
        <ClientReplyForm ticketId={ticket.id} />
      </section>
    </div>
  );
}
