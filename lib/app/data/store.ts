import "server-only";
import { randomUUID } from "node:crypto";
import { isDemoMode } from "@/lib/app/env";
import { demoData } from "@/lib/app/demo";
import { supabaseServer } from "@/lib/app/supabase/server";
import type { Viewer } from "@/lib/app/data/types";

// One small read/write layer for the simpler tables, so each screen doesn't repeat
// the "Supabase or demo" split. With Supabase, RLS decides access (admins see all,
// clients see their own portal rows). Demo mode applies the same rules here.

type Op = "eq" | "neq" | "gte" | "lte" | "lt" | "in";
export type Filter = [col: string, op: Op, val: unknown];
type Row = Record<string, unknown>;

const DEMO_KEY: Record<string, string> = {
  clients_private: "clientsPrivate",
  gsc_daily: "gsc",
  gbp_metrics: "gbp",
  ticket_messages: "ticketMessages",
  work_log: "workLog",
  work_log_private: "workLogPrivate",
  invoices_revenue: "revenue",
  form_spam: "formSpam",
};

/** What a client login can read, mirroring the RLS policies */
const CLIENT_READ: Record<string, (r: Row) => boolean> = {
  leads: () => true,
  form_spam: () => true,
  gbp_metrics: () => true,
  reviews: () => true,
  gsc_daily: () => true,
  work_log: (r) => r.visible_to_client === true,
  reports: (r) => r.published === true,
};

async function demoTable(table: string): Promise<Row[]> {
  const d = (await demoData()) as unknown as Record<string, Row[]>;
  const key = DEMO_KEY[table] ?? table;
  if (!d[key]) d[key] = [];
  return d[key];
}

function match(r: Row, filters: Filter[]) {
  return filters.every(([col, op, val]) => {
    const v = r[col];
    if (op === "eq") return v === val;
    if (op === "neq") return v !== val;
    if (op === "gte") return String(v) >= String(val);
    if (op === "lte") return String(v) <= String(val);
    if (op === "lt") return String(v) < String(val);
    return (val as unknown[]).includes(v);
  });
}

export async function list<T = Row>(
  viewer: Viewer,
  table: string,
  opts: { filters?: Filter[]; order?: [string, "asc" | "desc"]; limit?: number; select?: string } = {},
): Promise<T[]> {
  const filters = opts.filters ?? [];
  const limit = opts.limit ?? 2000;
  if (isDemoMode()) {
    let rows = (await demoTable(table)).filter((r) => match(r, filters));
    if (viewer.role !== "admin") {
      const rule = CLIENT_READ[table];
      rows = rule ? rows.filter((r) => viewer.clientIds.includes(r.client_id as string) && rule(r)) : [];
    }
    if (opts.order) {
      const [col, dir] = opts.order;
      rows = [...rows].sort((a, b) => (String(a[col] ?? "") < String(b[col] ?? "") ? -1 : 1) * (dir === "asc" ? 1 : -1));
    }
    return rows.slice(0, limit) as T[];
  }
  const sb = await supabaseServer();
  const out: Row[] = [];
  for (let from = 0; out.length < limit; from += 1000) {
    let q = sb.from(table).select(opts.select ?? "*");
    for (const [col, op, val] of filters) {
      if (op === "in") q = q.in(col, val as unknown[]);
      else if (op === "eq") q = q.eq(col, val as never);
      else if (op === "neq") q = q.neq(col, val as never);
      else if (op === "gte") q = q.gte(col, val as never);
      else if (op === "lt") q = q.lt(col, val as never);
      else q = q.lte(col, val as never);
    }
    if (opts.order) q = q.order(opts.order[0], { ascending: opts.order[1] === "asc" });
    const { data, error } = await q.range(from, Math.min(from + 999, limit - 1));
    if (error) throw error;
    out.push(...((data ?? []) as unknown as Row[]));
    if (!data || data.length < 1000) break;
  }
  return out as T[];
}

function assertAdmin(viewer: Viewer) {
  if (viewer.role !== "admin") throw new Error("Admins only");
}

export async function insert<T = Row>(viewer: Viewer, table: string, row: Row): Promise<T> {
  assertAdmin(viewer);
  if (isDemoMode()) {
    const r = { id: randomUUID(), created_at: new Date().toISOString(), ...row };
    (await demoTable(table)).push(r);
    return r as T;
  }
  const sb = await supabaseServer();
  const { data, error } = await sb.from(table).insert(row).select().single();
  if (error) throw error;
  return data as T;
}

export async function upsert(viewer: Viewer, table: string, row: Row, onConflict: string): Promise<void> {
  assertAdmin(viewer);
  if (isDemoMode()) {
    const keys = onConflict.split(",");
    const rows = await demoTable(table);
    const existing = rows.find((r) => keys.every((k) => r[k] === row[k]));
    if (existing) Object.assign(existing, row);
    else rows.push({ id: randomUUID(), ...row });
    return;
  }
  const sb = await supabaseServer();
  const { error } = await sb.from(table).upsert(row, { onConflict });
  if (error) throw error;
}

export async function update(viewer: Viewer, table: string, where: Row, patch: Row): Promise<void> {
  assertAdmin(viewer);
  if (isDemoMode()) {
    for (const r of await demoTable(table)) if (Object.entries(where).every(([k, v]) => r[k] === v)) Object.assign(r, patch);
    return;
  }
  const sb = await supabaseServer();
  let q = sb.from(table).update(patch);
  for (const [k, v] of Object.entries(where)) q = q.eq(k, v as never);
  const { error } = await q;
  if (error) throw error;
}

export async function remove(viewer: Viewer, table: string, where: Row): Promise<void> {
  assertAdmin(viewer);
  if (isDemoMode()) {
    const rows = await demoTable(table);
    const keep = rows.filter((r) => !Object.entries(where).every(([k, v]) => r[k] === v));
    rows.splice(0, rows.length, ...keep);
    return;
  }
  const sb = await supabaseServer();
  let q = sb.from(table).delete();
  for (const [k, v] of Object.entries(where)) q = q.eq(k, v as never);
  const { error } = await q;
  if (error) throw error;
}
