import type { NextRequest } from "next/server";
import { supabaseAdmin } from "@/lib/app/supabase/admin";
import { MIKE_EMAIL, sendEmail } from "@/lib/app/email/send";
import { requestsDueEmail } from "@/lib/app/email/templates";

// Vercel Cron, once a day: email Mike about open client requests due within 3 days.
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!process.env.CRON_SECRET || request.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return new Response("Unauthorized", { status: 401 });
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/New_York" });
  const until = new Date(new Date(`${today}T12:00:00Z`).getTime() + 3 * 86400000).toISOString().slice(0, 10);
  const { data, error } = await supabaseAdmin()
    .from("tickets")
    .select("id, title, due_date, clients(name)")
    .neq("status", "done")
    .gte("due_date", today)
    .lte("due_date", until)
    .order("due_date");
  if (error) return Response.json({ error: error.message }, { status: 500 });
  if (!data?.length) return Response.json({ sent: 0 });
  const items = data.map((t) => ({
    clientName: (t.clients as unknown as { name: string } | null)?.name ?? "Client",
    title: t.title as string,
    daysLeft: Math.round((Date.parse(`${t.due_date}T12:00:00Z`) - Date.parse(`${today}T12:00:00Z`)) / 86400000),
    link: `https://mpldigitalservices.com/admin/tickets/${t.id}`,
  }));
  const res = await sendEmail({ to: MIKE_EMAIL, ...requestsDueEmail({ items }) });
  return Response.json({ sent: items.length, ok: res.ok });
}
