/**
 * Creates sign-ins for the 3 fake sample clients in Supabase and links them to
 * their businesses. Safe to run twice. Fake example.com emails only.
 * Run: npx tsx --env-file=.env.local scripts/create-demo-users.mts
 * The shared password is DEMO_USER_PASSWORD from .env.local (generated and saved there if missing).
 */
import { appendFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { generateSeed } from "../lib/app/seed/generate";

const url = process.env.NEXT_PUBLIC_SB_SUPABASE_URL;
const key = process.env.SB_SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("Set NEXT_PUBLIC_SB_SUPABASE_URL and SB_SUPABASE_SERVICE_ROLE_KEY (vercel env pull)");

let password = process.env.DEMO_USER_PASSWORD;
if (!password) {
  password = randomBytes(12).toString("base64url");
  appendFileSync(".env.local", `\n# Shared password for the fake sample client logins (scripts/create-demo-users.mts)\nDEMO_USER_PASSWORD=${password}\n`);
  console.log("Generated DEMO_USER_PASSWORD and saved it to .env.local");
}

const sb = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const seed = generateSeed();

for (const u of seed.clientUsers) {
  if (!u.email.endsWith(".example.com")) throw new Error(`Refusing non-example email ${u.email}`);
  const { error } = await sb.auth.admin.createUser({
    id: u.user_id,
    email: u.email,
    password,
    email_confirm: true,
    user_metadata: { full_name: u.full_name },
  });
  if (error && !/already/i.test(error.message)) throw error;
  const link = await sb.from("client_users").upsert({ user_id: u.user_id, client_id: u.client_id, first_name: u.first_name });
  if (link.error) throw link.error;
  await sb.from("tickets").update({ created_by: u.user_id }).eq("client_id", u.client_id).is("created_by", null);
  console.log(`${u.email} -> ${u.client_id}`);
}
