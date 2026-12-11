"use server";

import { siteOrigin } from "@/lib/app/password-link";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin, requireClient } from "@/lib/app/auth";
import { getPortalClient } from "@/lib/app/data";
import { addTicketMessage, createTicket, getTicket, setTicketStatus, ticketRecipients, STATUSES } from "@/lib/app/data/tickets";
import { nyToday } from "@/lib/app/format";
import { MIKE_EMAIL, sendEmail, type Email } from "@/lib/app/email/send";
import { ticketDoneEmail, ticketForMikeEmail, ticketReceivedEmail, ticketReplyEmail } from "@/lib/app/email/templates";

export type TicketFormState = { error?: string; values?: Record<string, string> };

const origin = siteOrigin;

/** Emails never block or undo the save. Failures are logged by sendEmail. */
async function sendAll(emails: Email[]) {
  await Promise.allSettled(emails.map(sendEmail));
}

const requestSchema = z.object({
  title: z.string().trim().min(3, "Give it a short title.").max(140, "Keep the title under 140 characters."),
  body: z.string().trim().max(5000, "That's a lot. Keep it under 5,000 characters."),
  urgent: z.boolean(),
  due_date: z.union([z.literal(""), z.iso.date("Pick a real date.")]).refine((d) => !d || d >= nyToday(), "Pick today or a later date."),
});

/** Client: send a new request */
export async function createRequest(_: TicketFormState, form: FormData): Promise<TicketFormState> {
  const viewer = await requireClient();
  const parsed = requestSchema.safeParse({
    title: form.get("title") ?? "",
    body: form.get("body") ?? "",
    urgent: form.get("urgent") === "on",
    due_date: form.get("due_date") ?? "",
  });
  // Sent back with any error so the form keeps what they typed
  const values = { title: String(form.get("title") ?? ""), body: String(form.get("body") ?? ""), due_date: String(form.get("due_date") ?? ""), urgent: form.get("urgent") === "on" ? "on" : "" };
  if (!parsed.success) return { error: parsed.error.issues[0].message, values };
  const client = await getPortalClient(viewer);
  if (!client) return { error: "Your account isn't linked to a business yet. Call or text Mike.", values };

  let id: string;
  try {
    const t = await createTicket(viewer, client.id, { title: parsed.data.title, body: parsed.data.body, priority: parsed.data.urgent ? "urgent" : "normal", due_date: parsed.data.due_date || null });
    id = t.id;
    const base = await origin();
    await sendAll([
      { to: viewer.email, ...ticketReceivedEmail({ firstName: viewer.firstName, ticket: t, link: `${base}/portal/requests/${t.id}` }) },
      {
        to: MIKE_EMAIL,
        ...ticketForMikeEmail({ kind: "new", clientName: client.name, who: `${viewer.name} (${viewer.email})`, ticket: t, link: `${base}/admin/tickets/${t.id}` }),
      },
    ]);
  } catch (e) {
    console.error("[tickets] create failed", e);
    return { error: "That didn't save. Try again, or call or text Mike.", values };
  }
  revalidatePath("/portal/requests");
  redirect(`/portal/requests/${id}?sent=1`);
}

const messageSchema = z.string().trim().min(1, "Write a message first.").max(5000, "Keep it under 5,000 characters.");

/** Client: add a message to one of their requests */
export async function clientReply(_: TicketFormState, form: FormData): Promise<TicketFormState> {
  const viewer = await requireClient();
  const id = String(form.get("ticket_id") ?? "");
  const body = messageSchema.safeParse(form.get("body") ?? "");
  if (!body.success) return { error: body.error.issues[0].message };
  const found = await getTicket(viewer, id);
  if (!found) return { error: "Couldn't find that request." };
  try {
    await addTicketMessage(viewer, id, body.data);
    await sendAll([
      {
        to: MIKE_EMAIL,
        ...ticketForMikeEmail({
          kind: "reply",
          clientName: found.ticket.client_name,
          who: `${viewer.name} (${viewer.email})`,
          ticket: found.ticket,
          message: body.data,
          link: `${await origin()}/admin/tickets/${id}`,
        }),
      },
    ]);
  } catch (e) {
    console.error("[tickets] client reply failed", e);
    return { error: "That didn't send. Try again." };
  }
  revalidatePath(`/portal/requests/${id}`);
  return {};
}

/**
 * Admin: reply, add an internal note, and/or close the request.
 * intent = "reply" | "note" | "done". "done" sends the client the finished email,
 * with the message (if any) as the closing note.
 */
export async function adminReply(_: TicketFormState, form: FormData): Promise<TicketFormState> {
  const viewer = await requireAdmin();
  const id = String(form.get("ticket_id") ?? "");
  const intent = String(form.get("intent") ?? "reply");
  const raw = String(form.get("body") ?? "").trim();
  if (intent !== "done" && !raw) return { error: "Write a message first." };
  if (raw.length > 5000) return { error: "Keep it under 5,000 characters." };
  const found = await getTicket(viewer, id);
  if (!found) return { error: "Couldn't find that ticket." };
  const { ticket } = found;

  try {
    if (raw) await addTicketMessage(viewer, id, raw, intent === "note");
    const link = `${await origin()}/portal/requests/${id}`;
    const people = await ticketRecipients(ticket);
    if (intent === "done") {
      if (ticket.status !== "done") {
        await setTicketStatus(viewer, id, "done");
        await sendAll(people.map((p) => ({ to: p.email, ...ticketDoneEmail({ firstName: p.firstName, ticket, note: raw || undefined, link }) })));
      }
    } else if (intent === "reply") {
      // Writing back on a new request moves it along; asking a question waits on the client
      if (ticket.status === "open") await setTicketStatus(viewer, id, "in_progress");
      await sendAll(people.map((p) => ({ to: p.email, ...ticketReplyEmail({ firstName: p.firstName, ticket, message: raw, link }) })));
    }
  } catch (e) {
    console.error("[tickets] admin reply failed", e);
    return { error: "That didn't save. Try again." };
  }
  revalidatePath(`/admin/tickets/${id}`);
  revalidatePath("/admin/tickets");
  return {};
}

/** Admin: change status from the dropdown. Moving to done sends the finished email. */
export async function adminSetStatus(form: FormData) {
  const viewer = await requireAdmin();
  const id = String(form.get("ticket_id") ?? "");
  const status = z.enum(STATUSES as [string, ...string[]]).parse(form.get("status")) as (typeof STATUSES)[number];
  const found = await getTicket(viewer, id);
  if (!found || found.ticket.status === status) return;
  await setTicketStatus(viewer, id, status);
  if (status === "done") {
    const link = `${await origin()}/portal/requests/${id}`;
    const people = await ticketRecipients(found.ticket);
    await sendAll(people.map((p) => ({ to: p.email, ...ticketDoneEmail({ firstName: p.firstName, ticket: found.ticket, link }) })));
  }
  revalidatePath(`/admin/tickets/${id}`);
  revalidatePath("/admin/tickets");
}
