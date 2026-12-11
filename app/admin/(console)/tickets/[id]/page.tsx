import Link from "next/link";
import { io } from "next/cache";
import { needBy, nyToday } from "@/lib/app/format";
import { notFound } from "next/navigation";
import { PageHeader, Panel, StatusLabel, TICKET_STATUS } from "@/components/app/admin/crm";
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

  const [tone, label] = TICKET_STATUS[ticket.status];
  await io();
  const due = ticket.due_date ? needBy(ticket.due_date, ticket.status === "done" ? undefined : nyToday()) : null;

  return (
    <div className="max-w-5xl">
      <p className="mb-2 text-[13px]">
        <Link href="/admin/tickets" className="text-st-new hover:underline">
          Requests
        </Link>
        <span className="text-ink-3"> / {ticket.client_name}</span>
      </p>
      <PageHeader
        title={ticket.title}
        sub={
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <StatusLabel tone={tone}>{label}</StatusLabel>
            {ticket.priority === "urgent" && <span className="font-medium text-bad">Urgent</span>}
            {due && <span className={due.late ? "font-medium text-bad" : "font-medium text-warn"}>{due.text}</span>}
            <span className="tnum">Opened {fmtWhen(ticket.created_at)}</span>
          </span>
        }
      />
      <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
        <div className="grid gap-5">
          <Panel title="Request">
            {ticket.body ? <p className="whitespace-pre-wrap text-[14px] leading-relaxed">{ticket.body}</p> : <p className="text-ink-3">No details given.</p>}
            {messages.length > 0 && (
              <div className="mt-4">
                <Thread messages={messages} compact />
              </div>
            )}
          </Panel>
          <Panel title="Reply">
            <AdminReplyForm ticketId={ticket.id} isDone={ticket.status === "done"} />
          </Panel>
        </div>
        <div className="grid content-start gap-5">
          <Panel title="Status">
            <StatusSelect ticketId={ticket.id} status={ticket.status} labels={STATUS_LABEL_ADMIN} />
          </Panel>
          <Panel title="Client">
            <Link href={`/admin/clients/${ticket.client_slug}`} className="font-medium text-st-new hover:underline">
              {ticket.client_name}
            </Link>
            {people.length > 0 && <p className="mt-2 text-[13px] text-ink-3">Emails go to {people.map((p) => p.email).join(", ")}</p>}
          </Panel>
        </div>
      </div>
    </div>
  );
}
