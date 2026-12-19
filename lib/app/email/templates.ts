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

/** To a new client login: their portal is ready, sign in with an email code */
export function welcomeEmail(o: { firstName: string; clientName: string; loginUrl: string }) {
  const subject = `Your ${o.clientName} client portal is ready`;
  const hi = o.firstName ? `Hi ${esc(o.firstName)}, your portal is ready` : "Your portal is ready";
  const html = layout({
    preview: "Sign in with your email to see your calls, reviews and what I'm working on.",
    body: `<p style="margin:0 0 12px;font-size:22px;font-weight:600;">${hi}</p>
<p style="margin:0 0 12px;color:${C.ink2};">I set up a client portal for <strong style="color:${C.ink};">${esc(o.clientName)}</strong>. It's where you'll see your calls, reviews and what I've been working on, and where you can send me requests.</p>
<p style="margin:0;color:${C.ink2};">There's no password. Enter this email address on the sign-in page and I'll email you a 6-digit code.</p>
${button(o.loginUrl, "Sign in")}`,
  });
  const text = `${o.firstName ? `Hi ${o.firstName}, ` : ""}I set up a client portal for ${o.clientName}.\n\nSign in here with this email address. You'll get a 6-digit code, no password needed: ${o.loginUrl}\n\nMike Lopez, MPL Digital Services, (732) 533-8578`;
  return { subject, html, text };
}

/** To an existing login that was added to another profile */
export function accessAddedEmail(o: { firstName: string; clientName: string; loginUrl: string }) {
  const subject = `You can now see ${o.clientName} in your portal`;
  const html = layout({
    preview: `${o.clientName} was added to your client portal.`,
    body: `<p style="margin:0 0 12px;font-size:22px;font-weight:600;">${o.firstName ? `Hi ${esc(o.firstName)}` : "Good news"}</p>
<p style="margin:0;color:${C.ink2};">I added <strong style="color:${C.ink};">${esc(o.clientName)}</strong> to your client portal. Sign in with your email, then switch to it at the top of the page.</p>
${button(o.loginUrl, "Sign in")}`,
  });
  const text = `${o.firstName ? `Hi ${o.firstName}, ` : ""}I added ${o.clientName} to your client portal. Sign in with your email: ${o.loginUrl}\n\nMike`;
  return { subject, html, text };
}

/** Sign-in and create-account code */
export function signInCodeEmail(o: { code: string }) {
  const subject = `${o.code} is your MPL Digital Services sign-in code`;
  const html = layout({
    preview: "Your sign-in code. It works for 1 hour.",
    body: `<p style="margin:0 0 12px;font-size:22px;font-weight:600;">Your sign-in code</p>
<p style="margin:16px 0;font-size:34px;font-weight:700;letter-spacing:8px;color:${C.ink};font-family:Menlo,Consolas,monospace;">${esc(o.code)}</p>
<p style="margin:0;color:${C.ink2};">Type it on the sign-in page. It works for 1 hour and only once.</p>
<p style="margin:12px 0 0;font-size:14px;color:${C.ink3};">Didn't ask for this? Ignore it. Nobody can sign in without the code.</p>`,
  });
  const text = `Your MPL Digital Services sign-in code: ${o.code}\n\nIt works for 1 hour and only once. Didn't ask for this? Ignore it.`;
  return { subject, html, text };
}

/** To Mike when someone new confirms their email */
export function newSignupEmail(o: { email: string; link: string }) {
  const subject = `New sign-up: ${o.email}`;
  const html = layout({
    preview: "Someone created a portal account. Approve it and pick their website.",
    body: `<p style="margin:0 0 12px;font-size:22px;font-weight:600;">${esc(o.email)} created an account</p>
<p style="margin:0;color:${C.ink2};">They can't see anything until you approve them and connect a website.</p>
${button(o.link, "Review in All clients")}`,
  });
  const text = `${o.email} created a portal account. Approve them and connect a website: ${o.link}`;
  return { subject, html, text };
}

/** "Forgot your password?" */
export function resetPasswordEmail(o: { link: string }) {
  const subject = "Reset your MPL Digital Services password";
  const html = layout({
    preview: "Pick a new password. The link works for 1 hour.",
    body: `<p style="margin:0 0 12px;font-size:22px;font-weight:600;">Pick a new password</p>
<p style="margin:0;color:${C.ink2};">Someone (hopefully you) asked to reset the password for your client portal. This button works for 1 hour.</p>
${button(o.link, "Choose a new password")}
<p style="margin:0;font-size:14px;color:${C.ink3};">Didn't ask for this? Ignore it and your password stays the same.</p>`,
  });
  const text = `Pick a new password for your MPL Digital Services client portal (works for 1 hour):\n\n${o.link}\n\nDidn't ask for this? Ignore it and your password stays the same.`;
  return { subject, html, text };
}

/** To Mike when a client adds a domain in the portal */
export function domainAddedEmail(o: { who: string; domain: string; link: string }) {
  const subject = `${o.who} asked to add ${o.domain}`;
  const html = layout({
    preview: subject,
    body: `<p style="margin:0 0 12px;font-size:22px;font-weight:600;">${esc(subject)}</p>
<p style="margin:0;color:${C.ink2};">They can't see anything for it until you approve it. Open the admin dashboard and approve or decline it under Website requests.</p>
${button(o.link, "Open in admin")}`,
  });
  return { subject, html, text: `${subject}\n\nApprove or decline it in the admin: ${o.link}` };
}

export { esc as escapeHtml, layout as emailLayout, button as emailButton };

// Ticket emails ---------------------------------------------------------------

type T = { title: string; body?: string | null; priority?: string; due_date?: string | null };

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
${para(`${esc(o.who)}${urgent ? ", marked urgent" : ""}${o.ticket.due_date ? `, needs it by ${esc(o.ticket.due_date)}` : ""}`)}
${quote(message)}
${button(o.link, "Open in admin")}`,
  });
  const text = `${subject}\nFrom ${o.who}\n\n${message}\n\n${o.link}`;
  return { subject, html, text };
}

/** Admin sign-in code */
export function adminCodeEmail(o: { code: string }) {
  const subject = `${o.code} is your MPLDS admin code`;
  const html = layout({
    preview: "Your sign-in code. It works for 10 minutes.",
    body: `<p style="margin:0 0 12px;font-size:22px;font-weight:600;">Your sign-in code</p>
<p style="margin:16px 0;font-size:34px;font-weight:700;letter-spacing:8px;color:${C.ink};font-family:Menlo,Consolas,monospace;">${esc(o.code)}</p>
<p style="margin:0;color:${C.ink2};">Enter it on the admin sign-in page. It works for 10 minutes.</p>
<p style="margin:12px 0 0;font-size:14px;color:${C.ink3};">Didn't just sign in? Someone has your password. Change it right away.</p>`,
  });
  const text = `Your MPLDS admin sign-in code: ${o.code}\n\nIt works for 10 minutes. Didn't just sign in? Someone has your password. Change it right away.`;
  return { subject, html, text };
}

/** To the client when Mike publishes a monthly report */
export function reportPublishedEmail(o: { firstName: string; clientName: string; monthName: string; link: string }) {
  const subject = `Your ${o.monthName} report for ${o.clientName}`;
  const html = layout({
    preview: `How ${o.clientName} did in ${o.monthName}.`,
    body: `${heading(`Hi ${o.firstName}, your ${o.monthName} report is ready`)}
${para(`Here's how ${esc(o.clientName)} did last month: your Google numbers, leads, reviews and what I worked on.`)}
${button(o.link, "Read the report")}
${para("Questions about anything in it? Just reply to this email.", C.ink3)}`,
  });
  const text = `Hi ${o.firstName}, your ${o.monthName} report for ${o.clientName} is ready: ${o.link}\n\nQuestions? Just reply.\n\nMike`;
  return { subject, html, text };
}

/** To Mike, once a day: open requests due in the next 3 days (or today) */
export function requestsDueEmail(o: { items: { clientName: string; title: string; daysLeft: number; link: string }[] }) {
  const when = (d: number) => (d === 0 ? "due today" : d === 1 ? "due tomorrow" : `due in ${d} days`);
  const subject = o.items.length === 1 ? `Request ${when(o.items[0].daysLeft)}: ${o.items[0].clientName}` : `${o.items.length} client requests due soon`;
  const list = o.items
    .map((i) => `<p style="margin:0 0 12px;"><a href="${i.link}" style="color:${C.ink};font-weight:600;">${esc(i.clientName)}: ${esc(i.title)}</a><br><span style="color:${C.ink3};">${when(i.daysLeft)}</span></p>`)
    .join("");
  const html = layout({ preview: subject, body: `${heading("Requests coming due")}${list}` });
  const text = `${subject}\n\n${o.items.map((i) => `${i.clientName}: ${i.title} (${when(i.daysLeft)})\n${i.link}`).join("\n\n")}`;
  return { subject, html, text };
}
