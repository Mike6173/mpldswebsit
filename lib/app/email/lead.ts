import { emailLayout, escapeHtml as esc } from "@/lib/app/email/templates";

/** To Mike when a client's website form sends a lead */
export function emailLayoutText(clientName: string, l: { name: string | null; phone: string | null; email: string | null; message: string | null; source: string }) {
  const rows = [
    ["Name", l.name],
    ["Phone", l.phone],
    ["Email", l.email],
    ["Came from", l.source.replace("_", " ")],
  ].filter(([, v]) => v) as [string, string][];
  const subject = `New lead for ${clientName}${l.name ? `: ${l.name}` : ""}`;
  const html = emailLayout({
    preview: l.message?.slice(0, 120) ?? subject,
    body: `<p style="margin:0 0 12px;font-size:22px;font-weight:600;">New website lead for ${esc(clientName)}</p>
${rows.map(([k, v]) => `<p style="margin:0 0 4px;"><span style="color:#686d76;">${k}:</span> ${esc(v)}</p>`).join("")}
${l.message ? `<div style="margin:16px 0;padding:2px 0 2px 16px;border-left:3px solid #e3e3df;white-space:pre-wrap;">${esc(l.message)}</div>` : ""}`,
  });
  const text = `${subject}\n\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${l.message ?? ""}`;
  return { subject, html, text };
}
