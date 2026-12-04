import "server-only";

// Email provider: Resend (free plan, connected through the Vercel Marketplace).
// With no RESEND_API_KEY the app still runs: emails are printed to the server log instead.

export interface Email {
  to: string;
  subject: string;
  html: string;
  text: string;
}

const FROM = "MPL Digital Services <portal@mpldigitalservices.com>";
/** Replies from clients land in Mike's Gmail; the domain has no inbox. */
export const REPLY_TO = "mpldigitalservices@gmail.com";

export async function sendEmail(email: Email): Promise<{ ok: boolean; id?: string }> {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.info(`[email:mock] to=${email.to} subject="${email.subject}"\n${email.text}`);
    return { ok: true, id: "mock" };
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, reply_to: REPLY_TO, ...email }),
  });
  if (!res.ok) {
    console.error(`[email] Resend refused (${res.status}): ${await res.text()}`);
    return { ok: false };
  }
  const data = (await res.json()) as { id: string };
  return { ok: true, id: data.id };
}
