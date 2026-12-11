import Link from "next/link";
import { fmtNeedBy } from "@/lib/app/format";
import { notFound } from "next/navigation";
import { AdminTopbar } from "@/components/app/admin/topbar";
import { AdminReplyForm, StatusSelect } from "@/components/app/tickets/forms";
import { Thread } from "@/components/app/tickets/thread";
import { requireAdmin } from "@/lib/app/auth";
import { getTicket, ticketRecipients, STATUS_LABEL_ADMIN } from "@/lib/app/data/tickets";
import { fmtWhen } from "@/lib/app/format";

export const metadata = { title: "Ticket" };

export default async function AdminTicketPage({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await requireAdmin();
  const { id } = await params;
  const found = await getTicket(viewer, id);
  if (!found) notFound();
  const { ticket, messages } = found;
  const people = await ticketRecipients(ticket);

  return (
    <div className="max-w-3xl">
      <AdminTopbar title="Ticket">
        <Link href="/admin/tickets" className="text-[13px] text-ink-3 hover:text-ink">
          All tickets
        </Link>
      </AdminTopbar>

      <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-[20px] font-semibold">
            {ticket.title}
            {ticket.priority === "urgent" && <span className="ml-2 text-[14px] text-bad">Urgent</span>}
            {ticket.due_date && <span className="ml-2 text-[14px] font-normal text-warn">{fmtNeedBy(ticket.due_date)}</span>}
          </h2>
          <p className="mt-1 text-[13px] text-ink-3">
            <Link href={`/admin/clients/${ticket.client_slug}`} className="text-ink-2 hover:text-accent">
              {ticket.client_name}
            </Link>
            <span className="tnum"> · opened {fmtWhen(ticket.created_at)}</span>
            {people.length > 0 && <> · emails go to {people.map((p) => p.email).join(", ")}</>}
          </p>
        </div>
        <StatusSelect ticketId={ticket.id} status={ticket.status} labels={STATUS_LABEL_ADMIN} />
      </div>

      {ticket.body && <p className="mt-5 whitespace-pre-wrap text-[14px] leading-relaxed">{ticket.body}</p>}

      <section aria-label="Thread" className="mt-6">
        <Thread messages={messages} compact />
      </section>

      <section className="mt-6">
        <AdminReplyForm ticketId={ticket.id} isDone={ticket.status === "done"} />
      </section>
    </div>
  );
}
