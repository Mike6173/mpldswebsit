import { beforeAll, describe, expect, it } from "vitest";
import type { PGlite } from "@electric-sql/pglite";
import { asUser, freshDb } from "./helpers/db";

const ADMIN = "00000000-0000-4000-8000-00000000000a";
const ALICE = "00000000-0000-4000-8000-0000000000a1"; // client user of client A
const BOB = "00000000-0000-4000-8000-0000000000b1"; // client user of client B
const A = "10000000-0000-4000-8000-00000000000a";
const B = "10000000-0000-4000-8000-00000000000b";
const TA = "20000000-0000-4000-8000-00000000000a";
const TB = "20000000-0000-4000-8000-00000000000b";

let db: PGlite;

async function count(sql: string): Promise<number> {
  const r = await db.query<{ n: number }>(`select count(*)::int as n from (${sql}) x`);
  return r.rows[0].n;
}

beforeAll(async () => {
  db = await freshDb();
  await db.exec(`
    insert into auth.users (id, email) values
      ('${ADMIN}', 'admin@example.com'), ('${ALICE}', 'alice@example.com'), ('${BOB}', 'bob@example.com');
    update public.profiles set role = 'admin' where user_id = '${ADMIN}';
    insert into public.clients (id, name, slug) values ('${A}', 'Client A', 'a'), ('${B}', 'Client B', 'b');
    insert into public.clients_private (client_id, retainer_amount, commission_rate, notes_internal)
      values ('${A}', 900, 0.05, 'secret A'), ('${B}', 1200, 0.1, 'secret B');
    insert into public.client_users (user_id, client_id) values ('${ALICE}', '${A}'), ('${BOB}', '${B}');
    insert into public.sites (client_id, domain) values ('${A}', 'a.example.com'), ('${B}', 'b.example.com');
    insert into public.leads (client_id, type, occurred_at, source, job_value)
      values ('${A}', 'call', now(), 'gbp', 500), ('${B}', 'form', now(), 'chatgpt', 800);
    insert into public.form_spam (client_id, name, message, reason)
      values ('${A}', 'Bot A', 'cheap seo', 'honeypot'), ('${B}', 'Bot B', 'cheap links', 'links');
    insert into public.reviews (client_id, rating, created_at) values ('${A}', 5, now()), ('${B}', 4, now());
    insert into public.gsc_daily (client_id, date, page, query, clicks) values
      ('${A}', current_date, '/', 'water damage', 4), ('${B}', current_date, '/', 'window cleaning', 7);
    insert into public.work_log (id, client_id, date, title, visible_to_client) values
      ('30000000-0000-4000-8000-000000000001', '${A}', current_date, 'Visible to A', true),
      ('30000000-0000-4000-8000-000000000002', '${A}', current_date, 'Hidden from A', false),
      ('30000000-0000-4000-8000-000000000003', '${B}', current_date, 'B work', true);
    insert into public.work_log_private (work_log_id, description_internal)
      values ('30000000-0000-4000-8000-000000000001', 'internal detail');
    insert into public.tickets (id, client_id, title) values ('${TA}', '${A}', 'A ticket'), ('${TB}', '${B}', 'B ticket');
    insert into public.ticket_messages (ticket_id, body, internal) values
      ('${TA}', 'public reply', false), ('${TA}', 'internal note', true), ('${TB}', 'B reply', false);
    insert into public.invoices_revenue (client_id, month, retainer) values ('${A}', '2026-11-01', 900);
    insert into public.reports (client_id, month, published) values ('${A}', '2026-10-01', true), ('${A}', '2026-11-01', false);
    insert into public.tasks (client_id, title) values ('${A}', 'Fix titles');
    insert into public.activity_log (action) values ('seed');
  `);
});

describe("client isolation", () => {
  it("a client sees only their own client row", async () => {
    await asUser(db, ALICE, async () => {
      const r = await db.query<{ id: string }>("select id from public.clients");
      expect(r.rows.map((x) => x.id)).toEqual([A]);
    });
  });

  it("a client cannot read another client's portal data", async () => {
    await asUser(db, ALICE, async () => {
      for (const t of ["leads", "reviews", "gsc_daily", "tickets", "work_log", "form_spam"]) {
        expect(await count(`select 1 from public.${t} where client_id = '${B}'`), t).toBe(0);
        expect(await count(`select 1 from public.${t} where client_id = '${A}'`), t).toBeGreaterThan(0);
      }
      expect(await count(`select 1 from public.ticket_messages where ticket_id = '${TB}'`)).toBe(0);
    });
  });

  it("a client never sees internal fields, notes or revenue", async () => {
    await asUser(db, ALICE, async () => {
      for (const t of [
        "clients_private",
        "work_log_private",
        "invoices_revenue",
        "sites",
        "tasks",
        "activity_log",
        "keywords",
        "competitors",
        "backlinks",
        "audit_issues",
        "ai_visibility_checks",
      ]) {
        expect(await count(`select 1 from public.${t}`), t).toBe(0);
      }
      expect(await count(`select 1 from public.ticket_messages where internal`)).toBe(0);
      expect(await count(`select 1 from public.ticket_messages`)).toBe(1);
      expect(await count(`select 1 from public.work_log where not visible_to_client`)).toBe(0);
      expect(await count(`select 1 from public.reports where not published`)).toBe(0);
      await expect(db.query("select * from public.integration_secrets")).rejects.toThrow();
    });
  });

  it("a client cannot make themselves admin or link to another client", async () => {
    await asUser(db, ALICE, async () => {
      await db.query(`update public.profiles set role = 'admin' where user_id = '${ALICE}'`);
      await expect(db.query(`insert into public.client_users (user_id, client_id) values ('${ALICE}', '${B}')`)).rejects.toThrow();
    });
    const r = await db.query<{ role: string }>(`select role from public.profiles where user_id = '${ALICE}'`);
    expect(r.rows[0].role).toBe("client");
  });

  it("a client can open a ticket for themselves but not for another client", async () => {
    await asUser(db, ALICE, async () => {
      await db.query(`insert into public.tickets (client_id, created_by, title) values ('${A}', '${ALICE}', 'New request')`);
      await expect(
        db.query(`insert into public.tickets (client_id, created_by, title) values ('${B}', '${ALICE}', 'Sneaky')`),
      ).rejects.toThrow();
    });
  });

  it("a client cannot post an internal note or write on another client's ticket", async () => {
    await asUser(db, ALICE, async () => {
      await db.query(`insert into public.ticket_messages (ticket_id, author_id, body) values ('${TA}', '${ALICE}', 'thanks')`);
      await expect(
        db.query(`insert into public.ticket_messages (ticket_id, author_id, body, internal) values ('${TA}', '${ALICE}', 'x', true)`),
      ).rejects.toThrow();
      await expect(
        db.query(`insert into public.ticket_messages (ticket_id, author_id, body) values ('${TB}', '${ALICE}', 'x')`),
      ).rejects.toThrow();
    });
  });

  it("a client cannot change ticket status or delete leads", async () => {
    await asUser(db, ALICE, async () => {
      await db.query(`update public.tickets set status = 'done' where id = '${TA}'`);
      await db.query(`delete from public.leads where client_id = '${A}'`);
    });
    const t = await db.query<{ status: string }>(`select status from public.tickets where id = '${TA}'`);
    expect(t.rows[0].status).toBe("open");
    expect(await count(`select 1 from public.leads where client_id = '${A}'`)).toBe(1);
  });

  it("a client can read their spam folder but not add to it or empty it", async () => {
    await asUser(db, ALICE, async () => {
      await expect(
        db.query(`insert into public.form_spam (client_id, message, reason) values ('${A}', 'x', 'links')`),
      ).rejects.toThrow();
      await db.query(`delete from public.form_spam`);
      await db.query(`update public.form_spam set message = 'changed'`);
    });
    expect(await count(`select 1 from public.form_spam where client_id = '${A}' and message = 'cheap seo'`)).toBe(1);
    expect(await count(`select 1 from public.form_spam`)).toBe(2);
  });

  it("a client reply moves a waiting or done request back to Mike, an internal note doesn't", async () => {
    await db.query(`update public.tickets set status = 'waiting_on_client' where id = '${TA}'`);
    await asUser(db, ALICE, async () => {
      await db.query(`insert into public.ticket_messages (ticket_id, author_id, body) values ('${TA}', '${ALICE}', 'Saturday works')`);
    });
    let t = await db.query<{ status: string }>(`select status from public.tickets where id = '${TA}'`);
    expect(t.rows[0].status).toBe("in_progress");
    await db.query(`update public.tickets set status = 'done' where id = '${TA}'`);
    await asUser(db, ALICE, async () => {
      await db.query(`insert into public.ticket_messages (ticket_id, author_id, body) values ('${TA}', '${ALICE}', 'Still broken')`);
    });
    t = await db.query<{ status: string }>(`select status from public.tickets where id = '${TA}'`);
    expect(t.rows[0].status).toBe("open");
  });

  it("the Search Console summary function can't reach another client's data", async () => {
    await db.exec(`insert into public.gsc_daily (client_id, date, page, query, clicks) values
      ('${A}', current_date, '', 'a search', 3), ('${B}', current_date, '', 'b search', 9)`);
    await asUser(db, ALICE, async () => {
      const mine = await db.query<{ key: string }>(`select key from public.gsc_top('${A}', current_date - 1, current_date, 'query')`);
      expect(mine.rows.map((r) => r.key)).toEqual(["a search"]);
      const theirs = await db.query(`select * from public.gsc_top('${B}', current_date - 1, current_date, 'query')`);
      expect(theirs.rows).toHaveLength(0);
    });
  });

  it("adding a domain waits for Mike, gives the same answer for every site, and only Mike can approve", async () => {
    let reqId = "";
    await asUser(db, BOB, async () => {
      const taken = await db.query<{ r: { status: string } }>("select public.client_add_domain('https://www.a.example.com/about') as r");
      expect(taken.rows[0].r.status).toBe("pending");
      expect(await count(`select 1 from public.clients where id = '${A}'`)).toBe(0);
      const added = await db.query<{ r: { status: string } }>("select public.client_add_domain('bobsnewsite.com') as r");
      expect(added.rows[0].r.status).toBe("pending");
      expect(await count("select 1 from public.clients where website_url = 'https://bobsnewsite.com'")).toBe(0);
      const again = await db.query<{ r: { status: string; repeat: boolean } }>("select public.client_add_domain('www.bobsnewsite.com') as r");
      expect(again.rows[0].r).toMatchObject({ status: "pending", repeat: true });
      const mine = await db.query<{ r: { status: string } }>("select public.client_add_domain('b.example.com') as r");
      expect(mine.rows[0].r.status).toBe("mine");
      const bad = await db.query<{ r: { status: string } }>("select public.client_add_domain('not a domain') as r");
      expect(bad.rows[0].r.status).toBe("invalid");
      expect(await count("select 1 from public.domain_requests")).toBe(2);
      reqId = (await db.query<{ id: string }>("select id from public.domain_requests where domain = 'bobsnewsite.com'")).rows[0].id;
      await expect(db.query(`select public.admin_approve_domain('${reqId}')`)).rejects.toThrow();
      await db.query("update public.domain_requests set status = 'approved'");
      expect(await count("select 1 from public.domain_requests where status = 'approved'")).toBe(0);
    });
    await asUser(db, ALICE, async () => {
      expect(await count("select 1 from public.domain_requests")).toBe(0);
    });
    await asUser(db, ADMIN, async () => {
      await db.query(`select public.admin_approve_domain('${reqId}')`);
    });
    await asUser(db, BOB, async () => {
      expect(await count("select 1 from public.clients where website_url = 'https://bobsnewsite.com' and status = 'prospect'")).toBe(1);
      expect(await count(`select 1 from public.clients where id = '${A}'`)).toBe(0);
    });
  });

  it("logged-out users get nothing", async () => {
    await db.exec("set role anon");
    try {
      await expect(db.query("select * from public.clients")).rejects.toThrow();
      await expect(db.query("select * from public.form_spam")).rejects.toThrow();
    } finally {
      await db.exec("reset role");
    }
  });
});

describe("admin", () => {
  it("an admin sees every client and the private fields", async () => {
    await asUser(db, ADMIN, async () => {
      expect(await count("select 1 from public.clients")).toBe(3); // A, B and the domain Bob added
      expect(await count("select 1 from public.clients_private")).toBe(2);
      expect(await count("select 1 from public.ticket_messages where internal")).toBe(1);
      expect(await count("select 1 from public.invoices_revenue")).toBe(1);
    });
  });

  it("admin email codes are never readable, and the check only passes for a verified session", async () => {
    const S1 = "40000000-0000-4000-8000-000000000001";
    const S2 = "40000000-0000-4000-8000-000000000002";
    await db.exec(`insert into public.admin_login_codes (session_id, user_id, code_hash, expires_at, verified_at)
      values ('${S1}', '${ADMIN}', 'x', now() + interval '10 minutes', now()),
             ('${S2}', '${ADMIN}', 'y', now() + interval '10 minutes', null)`);
    await asUser(db, ADMIN, async () => {
      await expect(db.query("select * from public.admin_login_codes")).rejects.toThrow();
      const ok = await db.query<{ ok: boolean }>("select public.admin_code_ok() as ok");
      expect(ok.rows[0].ok).toBe(true);
    }, S1);
    await asUser(db, ADMIN, async () => {
      const ok = await db.query<{ ok: boolean }>("select public.admin_code_ok() as ok");
      expect(ok.rows[0].ok).toBe(false);
    }, S2);
    // Someone else's session id doesn't count
    await asUser(db, ALICE, async () => {
      const ok = await db.query<{ ok: boolean }>("select public.admin_code_ok() as ok");
      expect(ok.rows[0].ok).toBe(false);
    }, S1);
  });

  it("the sign-in email log is server only", async () => {
    await db.exec(`insert into public.auth_email_log (email, kind) values ('x@example.com', 'create')`);
    for (const who of [ADMIN, ALICE]) {
      await asUser(db, who, async () => {
        await expect(db.query("select * from public.auth_email_log")).rejects.toThrow();
        await expect(db.query(`insert into public.auth_email_log (email, kind) values ('y@example.com', 'create')`)).rejects.toThrow();
      });
    }
  });

  it("even an admin cannot read stored API secrets through the API", async () => {
    await asUser(db, ADMIN, async () => {
      await expect(db.query("select * from public.integration_secrets")).rejects.toThrow();
    });
  });
});
