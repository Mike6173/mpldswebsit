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

// Ticket emails ---------------------------------------------------------------

type T = { title: string; body?: string | null; priority?: string };

const quote = (text: string) =>
  `<div style="margin:16px 0;padding:2px 0 2px 16px;border-left:3px solid ${C.line};color:${C.ink2};white-space:pre-wrap;">${esc(text)}</div>`;
const heading = (text: string) => `<p style="margin:0 0 12px;font-size:22px;font-weight:600;">${esc(text)}</p>`;
const para = (text: string, color = C.ink2) => `<p style="margin:0 0 12px;color:${color};">${text}</p>`;
const callLine = `For anything that can't wait, call or text me at <a href="tel:+17325338578" style="color:${C.ink};">(732) 533-8578</a>.`;

/** To the client, right after they send a request */
export function ticketReceivedEmail(o: { firstName: string; ticket: T; link: string }) {
  const urgent = o.ticket.priority === "urgent";
  const subject = `Got it: ${o.ticket.title}`;
  const html = layout({
    preview: "I got your request and I'm on it.",
    body: `${heading(`Thanks ${o.firstName}, I got your request`)}
${para(urgent ? "You marked it urgent, so it goes to the top of my list." : "I'll take a look and keep you posted here as it moves along.")}
${quote(`${o.ticket.title}${o.ticket.body ? `\n\n${o.ticket.body}` : ""}`)}
${button(o.link, "See your request")}
${para(callLine, C.ink3)}`,
  });
  const text = `Thanks ${o.firstName}, I got your request: ${o.ticket.title}\n\n${urgent ? "You marked it urgent, so it goes to the top of my list." : "I'll keep you posted as it moves along."}\n\nSee it here: ${o.link}\n\nFor anything that can't wait, call or text me at (732) 533-8578.\n\nMike`;
  return { subject, html, text };
}

/** To the client, when Mike marks the request done */
export function ticketDoneEmail(o: { firstName: string; ticket: T; note?: string; link: string }) {
  const subject = `Done: ${o.ticket.title}`;
  const html = layout({
    preview: "Your request is finished.",
    body: `${heading(`${o.firstName}, this one is done`)}
${para(`I finished your request: <strong style="color:${C.ink};">${esc(o.ticket.title)}</strong>`)}
${o.note ? quote(o.note) : ""}
${button(o.link, "See the details")}
${para("If anything doesn't look right, just reply to this email.", C.ink3)}`,
  });
  const text = `${o.firstName}, this one is done: ${o.ticket.title}\n\n${o.note ? `${o.note}\n\n` : ""}See the details: ${o.link}\n\nIf anything doesn't look right, just reply to this email.\n\nMike`;
  return { subject, html, text };
}

/** To the client, when Mike writes back on a request (not internal notes) */
export function ticketReplyEmail(o: { firstName: string; ticket: T; message: string; link: string }) {
  const subject = `Re: ${o.ticket.title}`;
  const html = layout({
    preview: o.message.slice(0, 120),
    body: `${heading(`Hi ${o.firstName}, I wrote back`)}
${para(`About: <strong style="color:${C.ink};">${esc(o.ticket.title)}</strong>`)}
${quote(o.message)}
${button(o.link, "Reply in your portal")}`,
  });
  const text = `Hi ${o.firstName}, I wrote back about: ${o.ticket.title}\n\n${o.message}\n\nReply here: ${o.link}\n\nMike`;
  return { subject, html, text };
}

/** To Mike, when a client sends a request or writes on one */
export function ticketForMikeEmail(o: { kind: "new" | "reply"; clientName: string; who: string; ticket: T; message?: string; link: string }) {
  const urgent = o.ticket.priority === "urgent";
  const subject =
    o.kind === "new" ? `${urgent ? "URGENT " : ""}New request from ${o.clientName}: ${o.ticket.title}` : `${o.clientName} replied: ${o.ticket.title}`;
  const message = o.kind === "new" ? `${o.ticket.title}${o.ticket.body ? `\n\n${o.ticket.body}` : ""}` : (o.message ?? "");
  const html = layout({
    preview: message.slice(0, 120),
    body: `${heading(o.kind === "new" ? `New request from ${o.clientName}` : `${o.clientName} replied`)}
${para(`${esc(o.who)}${urgent ? ", marked urgent" : ""}`)}
${quote(message)}
${button(o.link, "Open in admin")}`,
  });
  const text = `${subject}\nFrom ${o.who}\n\n${message}\n\n${o.link}`;
  return { subject, html, text };
}
