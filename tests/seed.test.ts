import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { freshDb } from "./helpers/db";
import { generateSeed } from "@/lib/app/seed/generate";

describe("seed data", () => {
  it("loads into the real schema without constraint errors", async () => {
    const db = await freshDb();
    await db.exec(readFileSync("supabase/seed.sql", "utf8"));
    const r = await db.query<{ n: number }>("select count(*)::int as n from public.clients");
    expect(r.rows[0].n).toBe(3);
  }, 60000);

  it("is clearly fake: 555-01xx numbers and example.com domains only", () => {
    const d = generateSeed();
    for (const l of d.leads) expect(l.caller_number).toMatch(/^\(732\) 555-01\d\d$/);
    for (const c of d.clients) expect(c.website_url).toMatch(/\.example\.com$/);
  });

  it("has every ticket status and some internal notes", () => {
    const d = generateSeed();
    expect(new Set(d.tickets.map((t) => t.status))).toEqual(new Set(["open", "in_progress", "waiting_on_client", "done"]));
    expect(d.ticketMessages.some((m) => m.internal)).toBe(true);
  });
});
