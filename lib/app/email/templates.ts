// Email layouts. Email clients ignore web fonts, CSS variables and most modern CSS,
// so these use inline styles and fixed colors that match the site tokens.

const SITE = "https://mpldigitalservices.com";
const C = { paper: "#f5f5f3", ink: "#0f1115", ink2: "#4a4f58", ink3: "#686d76", line: "#e3e3df", button: "#0f1115" };

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function layout(opts: { preview: string; body: string }) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
<body style="margin:0;padding:0;background:${C.paper};">
<span style="display:none;max-height:0;overflow:hidden;">${esc(opts.preview)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.paper};"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid ${C.line};">
<tr><td style="padding:28px 32px 22px;border-bottom:1px solid ${C.line};">
<a href="${SITE}"><img src="${SITE}/email/logo.png" width="180" height="60" alt="MPL Digital Services" style="display:block;border:0;"></a>
</td></tr>
<tr><td style="padding:28px 32px 32px;font-family:Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:${C.ink};">
${opts.body}
</td></tr>
<tr><td style="padding:18px 32px;border-top:1px solid ${C.line};font-family:Helvetica,Arial,sans-serif;font-size:13px;line-height:1.5;color:${C.ink3};">
Mike Lopez, MPL Digital Services, Marlboro, NJ. (732) 533-8578. Reply to this email to reach me.
</td></tr>
</table></td></tr></table></body></html>`;
}

function button(href: string, label: string) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0;"><tr><td style="background:${C.button};border-radius:999px;">
<a href="${esc(href)}" style="display:inline-block;padding:13px 26px;font-family:Helvetica,Arial,sans-serif;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;">${esc(label)}</a>
</td></tr></table>`;
}

export function signInEmail(link: string) {
  const subject = "Your sign-in link for MPL Digital Services";
  const html = layout({
    preview: "Tap the button to see your results. The link works once and expires in an hour.",
    body: `<p style="margin:0 0 12px;font-size:22px;font-weight:600;">Here's your sign-in link</p>
<p style="margin:0;color:${C.ink2};">Tap the button to open your results page. It works once and expires in an hour.</p>
${button(link, "Sign in")}
<p style="margin:0;font-size:14px;color:${C.ink3};">Didn't ask for this? You can ignore it. Nobody can sign in without this email.</p>`,
  });
  const text = `Here's your sign-in link for MPL Digital Services.\n\n${link}\n\nIt works once and expires in an hour. Didn't ask for this? You can ignore it.\n\nMike Lopez, MPL Digital Services, (732) 533-8578`;
  return { subject, html, text };
}

export { esc as escapeHtml, layout as emailLayout, button as emailButton };
