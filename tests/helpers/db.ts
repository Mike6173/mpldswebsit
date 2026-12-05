import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";

// Minimal stand-in for Supabase's auth schema so the real migrations run in PGlite.
const AUTH_STUB = `
create role anon nologin;
create role authenticated nologin;
create schema auth;
grant usage on schema auth to authenticated, anon;
create table auth.users (id uuid primary key, email text, raw_user_meta_data jsonb default '{}');
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
grant execute on function auth.uid() to authenticated, anon;
create function auth.jwt() returns jsonb language sql stable as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb
$$;
grant execute on function auth.jwt() to authenticated, anon;
`;

export async function freshDb() {
  const db = await PGlite.create();
  await db.exec(AUTH_STUB);
  const dir = join(process.cwd(), "supabase", "migrations");
  for (const f of readdirSync(dir)
    .filter((f) => f.endsWith(".sql"))
    .sort()) {
    await db.exec(readFileSync(join(dir, f), "utf8"));
  }
  return db;
}

/** Run queries as a logged-in Supabase user (role authenticated + JWT sub). */
export async function asUser<T>(db: PGlite, userId: string, fn: () => Promise<T>, sessionId = ""): Promise<T> {
  const claims = JSON.stringify({ sub: userId, session_id: sessionId });
  await db.exec(
    `set role authenticated; select set_config('request.jwt.claim.sub', '${userId}', false); select set_config('request.jwt.claims', '${claims}', false);`,
  );
  try {
    return await fn();
  } finally {
    await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false); select set_config('request.jwt.claims', '', false);`);
  }
}
