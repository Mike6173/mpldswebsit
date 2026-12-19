import { io } from "next/cache";
import Link from "next/link";
import { NoProfile } from "@/components/app/portal/empty";
import { requireClient } from "@/lib/app/auth";
import { getPortalClient } from "@/lib/app/data";
import { list } from "@/lib/app/data/store";
import type { FormSpam, Lead } from "@/lib/app/data/types";
import { fmtInt, fmtWhen } from "@/lib/app/format";
import { cn } from "@/lib/utils";

export const metadata = { title: "Website forms" };

// Every contact form from the client's website, and a spam folder beside it.
// Spam is what the lead endpoint caught (app/api/leads/[key]); it never counts as a lead.

const DAYS = 90;
const WHY: Record<FormSpam["reason"], string> = {
  honeypot: "Filled in a hidden field only bots can see",
  links: "Message was full of links",
};

type Entry = { id: string; at: string; name: string | null; email: string | null; phone: string | null; message: string | null; page: string | null; note?: string };

function pagePath(url: string | null) {
  if (!url) return null;
  try {
    return new URL(url).pathname;
  } catch {
    return url;
  }
}

function Entries({ items, empty }: { items: Entry[]; empty: string }) {
  if (!items.length) return <p className="mt-6 text-ink-2">{empty}</p>;
  return (
    <ul className="mt-6 border-t border-line">
      {items.map((e) => (
        <li key={e.id} className="grid gap-2 border-b border-line py-5 sm:grid-cols-[170px_1fr] sm:gap-6">
          <span className="tnum text-[14px] text-ink-3">{fmtWhen(e.at)}</span>
          <div className="min-w-0">
            <p className="font-medium">{e.name || "No name given"}</p>
            <p className="mt-0.5 flex flex-wrap gap-x-4 gap-y-1 text-[14px] text-ink-2">
              {e.email && (
                <a href={`mailto:${e.email}`} className="underline decoration-line underline-offset-4 hover:text-ink">
                  {e.email}
                </a>
              )}
              {e.phone && (
                <a href={`tel:${e.phone.replace(/[^\d+]/g, "")}`} className="underline decoration-line underline-offset-4 hover:text-ink">
                  {e.phone}
                </a>
              )}
              {pagePath(e.page) && <span className="text-ink-3">from {pagePath(e.page)}</span>}
            </p>
            {e.message && <p className="mt-2 whitespace-pre-line break-words text-[15px] leading-relaxed text-ink">{e.message}</p>}
            {e.note && <p className="mt-2 text-[13px] text-ink-3">{e.note}</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export default async function PortalForms({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const viewer = await requireClient();
  const client = await getPortalClient(viewer);
  if (!client) return <NoProfile name={viewer.firstName} />;
  const spamView = (await searchParams).view === "spam";
  await io();
  const since = new Date(new Date().getTime() - DAYS * 86400000).toISOString();

  const [forms, spam] = await Promise.all([
    list<Lead>(viewer, "leads", { filters: [["client_id", "eq", client.id], ["type", "eq", "form"], ["occurred_at", "gte", since]], order: ["occurred_at", "desc"] }),
    list<FormSpam>(viewer, "form_spam", { filters: [["client_id", "eq", client.id], ["received_at", "gte", since]], order: ["received_at", "desc"], limit: 500 }),
  ]);

  const inbox: Entry[] = forms.map((l) => ({ id: l.id, at: l.occurred_at, name: l.caller_name, email: l.email ?? null, phone: l.caller_number, message: l.message ?? l.ai_summary, page: l.landing_page }));
  const junk: Entry[] = spam.map((s) => ({ id: s.id, at: s.received_at, name: s.name, email: s.email, phone: s.phone, message: s.message, page: s.page, note: WHY[s.reason] }));

  const views = [
    { href: "/portal/forms", label: "Inbox", n: inbox.length, on: !spamView },
    { href: "/portal/forms?view=spam", label: "Spam", n: junk.length, on: spamView },
  ];

  return (
    <div>
      <h1 className="anim-rise max-w-3xl text-[clamp(2rem,5vw,3.25rem)] text-balance">
        Website <span className="serif">forms</span>
      </h1>
      <p className="mt-4 max-w-xl text-lg leading-relaxed text-ink-2">
        Everything people sent through the contact form on your website in the last {DAYS} days. Anything that looked like spam goes in its own folder so it never gets in your way, but you can still check it.
      </p>

      <nav aria-label="Form folders" className="mt-10 flex gap-6 border-b border-line">
        {views.map((v) => (
          <Link
            key={v.href}
            href={v.href}
            aria-current={v.on ? "page" : undefined}
            className={cn("-mb-px border-b-2 pb-3 text-[16px]", v.on ? "border-ink font-semibold text-ink" : "border-transparent text-ink-3 hover:text-ink")}
          >
            {v.label} <span className="tnum text-ink-3">{fmtInt(v.n)}</span>
          </Link>
        ))}
      </nav>

      {spamView ? (
        <>
          <p className="mt-6 max-w-2xl text-[15px] text-ink-2">
            These were caught as spam and didn&apos;t count as leads. If a real customer ended up here, just reply to them by email or phone.
          </p>
          <Entries items={junk} empty={`No spam in the last ${DAYS} days.`} />
        </>
      ) : (
        <Entries items={inbox} empty={`No form messages in the last ${DAYS} days. They show up here as soon as someone sends one.`} />
      )}
    </div>
  );
}
