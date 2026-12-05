import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { supabaseAdmin } from "@/lib/app/supabase/admin";

// API secrets (like the Google refresh token) live in integration_secrets, which has
// RLS on and no policies, so only the service role can read it. They are also
// encrypted (AES-256-GCM) so a database dump alone doesn't leak them.

function key() {
  const material = process.env.SECRETS_KEY || process.env.SB_SUPABASE_SERVICE_ROLE_KEY;
  if (!material) throw new Error("No key to encrypt secrets with");
  return createHash("sha256").update(material).digest();
}

function encrypt(plain: string) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const ct = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return [iv, c.getAuthTag(), ct].map((b) => b.toString("base64")).join(".");
}

function decrypt(stored: string) {
  const [iv, tag, ct] = stored.split(".").map((s) => Buffer.from(s, "base64"));
  const d = createDecipheriv("aes-256-gcm", key(), iv);
  d.setAuthTag(tag);
  return Buffer.concat([d.update(ct), d.final()]).toString("utf8");
}

export async function getSecret(provider: string): Promise<string | null> {
  const { data } = await supabaseAdmin().from("integration_secrets").select("ciphertext").eq("provider", provider).maybeSingle();
  if (!data) return null;
  try {
    return decrypt(data.ciphertext as string);
  } catch {
    return null;
  }
}

export async function setSecret(provider: string, value: string) {
  const { error } = await supabaseAdmin()
    .from("integration_secrets")
    .upsert({ provider, ciphertext: encrypt(value), updated_at: new Date().toISOString() });
  if (error) throw error;
}

export async function deleteSecret(provider: string) {
  await supabaseAdmin().from("integration_secrets").delete().eq("provider", provider);
}
