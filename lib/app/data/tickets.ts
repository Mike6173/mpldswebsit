import "server-only";
import { randomUUID } from "node:crypto";
import { isDemoMode } from "@/lib/app/env";
import { demoData } from "@/lib/app/demo";
import { supabaseServer } from "@/lib/app/supabase/server";
import type { Ticket, TicketMessage, TicketStatus, Viewer } from "@/lib/app/data/types";

// Tickets ("requests" on the client side). Same rule as the rest of lib/app/data:
// with Supabase, RLS decides what each viewer sees; in demo mode we filter here.

export type TicketRow = Ticket & { client_name: string; client_slug: string };

export const STATUS_LABEL: Record<TicketStatus, string> = {
  open: "Received",
  in_progress: "Working on it",
  waiting_on_client: "Waiting on you",
  done: "Done",
};
/** Admin wording for the same statuses */
export const STATUS_LABEL_ADMIN: Record<TicketStatus, string> = {
  open: "New",
  in_progress: "In progress",
  waiting_on_client: "Waiting on client",
  done: "Done",
};
export const STATUSES: TicketStatus[] = ["open", "in_progress", "waiting_on_client", "done"];

const byNewest = (a: { created_at: string }, b: { created_at: string }) => b.created_at.localeCompare(a.created_at);

export async function listTickets(viewer: Viewer): Promise<TicketRow[]> {
  if (isDemoMode()) {
    const d = await demoData();
    return d.tickets
      .filter((t) => viewer.role === "admin" || viewer.clientIds.includes(t.client_id))
      .map((t) => {
        const c = d.clients.find((x) => x.id === t.client_id)!;
        return { ...t, client_name: c.name, client_slug: c.slug };
      })
      .sort(byNewest);
  }
  const sb = await supabaseServer();
  const { data, error } = await sb.from("tickets").select("*, clients(name, slug)").order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map(({ clients, ...t }) => ({
    ...(t as Ticket),
    client_name: (clients as { name: string } | null)?.name ?? "",
    client_slug: (clients as { slug: string } | null)?.slug ?? "",
  }));
}

/** One ticket and its thread. Internal notes only come back for admins (RLS hides them from clients). */
export async function getTicket(viewer: Viewer, id: string): Promise<{ ticket: TicketRow; messages: TicketMessage[] } | null> {
  const ticket = (await listTickets(viewer)).find((t) => t.id === id);
  if (!ticket) return null;
  if (isDemoMode()) {
    const messages = (await demoData()).ticketMessages
      .filter((m) => m.ticket_id === id && (viewer.role === "admin" || !m.internal))
      .sort((a, b) => a.created_at.localeCompare(b.created_at));
    return { ticket, messages };
  }
  const sb = await supabaseServer();
  const { data, error } = await sb.from("ticket_messages").select("*").eq("ticket_id", id).order("created_at");
  if (error) throw error;
  return { ticket, messages: (data ?? []) as TicketMessage[] };
}

export async function createTicket(
  viewer: Viewer,
  clientId: string,
  input: { title: string; body: string; priority: "normal" | "urgent"; due_date: string | null },
): Promise<Ticket> {
  if (!viewer.clientIds.includes(clientId)) throw new Error("This account can't open requests for that business");
  if (isDemoMode()) {
    const now = new Date().toISOString();
    const t: Ticket = { id: randomUUID(), client_id: clientId, created_by: viewer.userId, status: "open", category: null, created_at: now, updated_at: now, ...input };
    (await demoData()).tickets.push(t);
    return t;
  }
  const sb = await supabaseServer();
  const { data, error } = await sb
    .from("tickets")
    .insert({ client_id: clientId, created_by: viewer.userId, status: "open", ...input })
    .select()
    .single();
  if (error) throw error;
  return data as Ticket;
}

export async function addTicketMessage(viewer: Viewer, ticketId: string, body: string, internal = false): Promise<void> {
  if (internal && viewer.role !== "admin") throw new Error("Only Mike can add internal notes");
  if (isDemoMode()) {
    const d = await demoData();
    d.ticketMessages.push({
      id: randomUUID(),
      ticket_id: ticketId,
      author_id: viewer.userId,
      author_name: viewer.name,
      body,
      internal,
      created_at: new Date().toISOString(),
    });
    // Same as the ticket_messages_move_status trigger in Supabase
    const t = d.tickets.find((x) => x.id === ticketId);
    if (t && !internal) {
      t.updated_at = new Date().toISOString();
      if (viewer.role !== "admin" && t.status === "waiting_on_client") t.status = "in_progress";
      if (viewer.role !== "admin" && t.status === "done") t.status = "open";
    }
    return;
  }
  const sb = await supabaseServer();
  const { error } = await sb
    .from("ticket_messages")
    .insert({ ticket_id: ticketId, author_id: viewer.userId, author_name: viewer.name, body, internal });
  if (error) throw error;
}

/** Admin only. RLS ignores client updates to tickets anyway. */
export async function setTicketStatus(viewer: Viewer, ticketId: string, status: TicketStatus): Promise<void> {
  if (viewer.role !== "admin") throw new Error("Only Mike can change a request's status");
  if (isDemoMode()) {
    const t = (await demoData()).tickets.find((x) => x.id === ticketId);
    if (t) {
      t.status = status;
      t.updated_at = new Date().toISOString();
    }
    return;
  }
  const sb = await supabaseServer();
  const { error } = await sb.from("tickets").update({ status }).eq("id", ticketId);
  if (error) throw error;
}

/** Email addresses to tell about a ticket: whoever opened it, else everyone on that client's account. */
export async function ticketRecipients(ticket: Ticket): Promise<{ email: string; firstName: string }[]> {
  if (isDemoMode()) {
    const users = (await demoData()).clientUsers.filter((u) => u.client_id === ticket.client_id);
    const opener = users.filter((u) => u.user_id === ticket.created_by);
    return (opener.length ? opener : users).map((u) => ({ email: u.email, firstName: u.first_name }));
  }
  // Runs as the admin (RLS lets admins read profiles and client_users)
  const sb = await supabaseServer();
  const { data: links } = await sb.from("client_users").select("user_id, first_name").eq("client_id", ticket.client_id);
  const ids = (links ?? []).map((l) => l.user_id as string);
  if (!ids.length) return [];
  const { data: profiles } = await sb.from("profiles").select("user_id, email").in("user_id", ids);
  const people = (profiles ?? [])
    .filter((p) => p.email)
    .map((p) => ({
      user_id: p.user_id as string,
      email: p.email as string,
      firstName: (links!.find((l) => l.user_id === p.user_id)?.first_name as string) ?? "there",
    }));
  const opener = people.filter((p) => p.user_id === ticket.created_by);
  return (opener.length ? opener : people).map(({ email, firstName }) => ({ email, firstName }));
}
