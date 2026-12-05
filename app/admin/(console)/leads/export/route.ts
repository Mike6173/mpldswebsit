import { requireAdmin } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";
import { list, type Filter } from "@/lib/app/data/store";
import type { Lead } from "@/lib/app/data/types";

// CSV of the leads currently filtered on the Leads screen
export async function GET(request: Request) {
  const viewer = await requireAdmin();
  const sp = new URL(request.url).searchParams;
  const clients = await listClients(viewer);
  const client = clients.find((c) => c.slug === sp.get("client"));
  const filters: Filter[] = [];
  if (client) filters.push(["client_id", "eq", client.id]);
  if (sp.get("status")) filters.push(["status", "eq", sp.get("status")]);
  if (sp.get("source")) filters.push(["source", "eq", sp.get("source")]);
  const leads = await list<Lead>(viewer, "leads", { filters, order: ["occurred_at", "desc"], limit: 20000 });
  const cols = ["occurred_at", "client", "type", "caller_name", "caller_number", "email", "source", "keyword", "landing_page", "status", "job_value", "message"];
  const esc = (v: unknown) => {
    const t = v == null ? "" : String(v);
    return /[",\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  const lines = [cols.join(",")].concat(
    leads.map((l) => cols.map((c) => esc(c === "client" ? clients.find((x) => x.id === l.client_id)?.name : (l as unknown as Record<string, unknown>)[c])).join(",")),
  );
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="leads${client ? `-${client.slug}` : ""}.csv"` },
  });
}
