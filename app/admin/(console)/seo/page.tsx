import Link from "next/link";
import { AdminTopbar } from "@/components/app/admin/topbar";
import { ClientFilter, DeleteForm, Label, NoClients, SectionTitle, SubmitButton, field, pickClient, td, th } from "@/components/app/admin/kit";
import { PageCheckForm } from "@/components/app/admin/page-check-form";
import { addCompetitor, addKeyword, deleteCompetitor, deleteKeyword } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";
import { list } from "@/lib/app/data/store";
import { getSearchTop } from "@/lib/app/data/search";
import { fmtDay, fmtInt } from "@/lib/app/format";
import { cn } from "@/lib/utils";

export const metadata = { title: "SEO Tools" };

type Keyword = { id: string; keyword: string; location: string | null };
type Competitor = { id: string; domain: string; notes: string | null };

const RANGES = [7, 28, 90];

export default async function SeoPage({ searchParams }: { searchParams: Promise<{ client?: string; days?: string; view?: string }> }) {
  const viewer = await requireAdmin();
  const sp = await searchParams;
  const clients = await listClients(viewer);
  const client = pickClient(clients, sp.client);
  if (!client)
    return (
      <div>
        <AdminTopbar title="SEO Tools" />
        <NoClients />
      </div>
    );
  const days = RANGES.includes(Number(sp.days)) ? Number(sp.days) : 28;
  const view = sp.view === "pages" ? "page" : "query";
  const f = [["client_id", "eq", client.id]] as [string, "eq", string][];
  const [top, allQueries, keywords, competitors] = await Promise.all([
    getSearchTop(viewer, client.id, days, view, 100),
    getSearchTop(viewer, client.id, 28, "query", 1000),
    list<Keyword>(viewer, "keywords", { filters: f, order: ["keyword", "asc"] }),
    list<Competitor>(viewer, "competitors", { filters: f, order: ["domain", "asc"] }),
  ]);
  const byQuery = new Map(allQueries.rows.map((r) => [r.key.toLowerCase(), r]));
  // Close to page one: lots of people seeing it, but sitting just past the top results
  const nearMisses = allQueries.rows.filter((r) => r.position >= 8 && r.position <= 20 && r.impressions >= 20).sort((a, b) => b.impressions - a.impressions).slice(0, 15);
  const href = (p: Record<string, string | number>) => `/admin/seo?${new URLSearchParams({ client: client.slug, days: String(days), view: view === "page" ? "pages" : "searches", ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, String(v)])) })}`;
  const tab = (active: boolean) => cn("border-b-2 pb-1.5", active ? "border-ink font-medium text-ink" : "border-transparent text-ink-3 hover:text-ink");
  const site = client.website_url ?? undefined;

  return (
    <div>
      <AdminTopbar title="SEO Tools">
        <ClientFilter clients={clients} current={client.slug} path="/admin/seo" />
      </AdminTopbar>

      <SectionTitle note={top.from ? `${fmtDay(top.from)} to ${fmtDay(top.to)}` : "No Search Console data yet"}>Search Console explorer</SectionTitle>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[13px]">
        <div className="flex gap-5">
          <Link href={href({ view: "searches" })} className={tab(view === "query")}>
            Searches
          </Link>
          <Link href={href({ view: "pages" })} className={tab(view === "page")}>
            Pages
          </Link>
        </div>
        <div className="flex gap-4">
          {RANGES.map((d) => (
            <Link key={d} href={href({ days: d })} className={tab(d === days)}>
              {d} days
            </Link>
          ))}
        </div>
      </div>
      {top.rows.length === 0 ? (
        <p className="mt-4 text-ink-3">
          Nothing here yet. Link this client to a Search Console property in <Link href="/admin/settings" className="underline underline-offset-4">Settings</Link> and run a sync.
        </p>
      ) : (
        <div className="max-h-[520px] overflow-y-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="sticky top-0 bg-paper text-ink-3">
              <tr className="border-b border-line">
                <th className={th}>{view === "query" ? "Search" : "Page"}</th>
                <th className={`${th} text-right`}>Clicks</th>
                <th className={`${th} text-right`}>Seen</th>
                <th className={`${th} text-right`}>Click rate</th>
                <th className={`${th} text-right`}>Avg spot</th>
              </tr>
            </thead>
            <tbody>
              {top.rows.map((r) => (
                <tr key={r.key} className="tnum border-b border-line">
                  <td className={`${td} max-w-[420px] truncate`}>{view === "page" ? r.key.replace(/^https?:\/\/[^/]+/, "") || "/" : r.key}</td>
                  <td className={`${td} text-right`}>{fmtInt(r.clicks)}</td>
                  <td className={`${td} text-right`}>{fmtInt(r.impressions)}</td>
                  <td className={`${td} text-right`}>{r.impressions ? `${((r.clicks / r.impressions) * 100).toFixed(1)}%` : ""}</td>
                  <td className={`${td} text-right`}>{r.position ? r.position.toFixed(1) : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {nearMisses.length > 0 && (
        <>
          <SectionTitle note="Last 28 days, sitting in spots 8 to 20">Almost on page one</SectionTitle>
          <p className="mt-2 text-[13px] text-ink-2">These already get seen. A better page, title or a few links could push them into the top results.</p>
          <table className="mt-1 w-full text-left text-[13px]">
            <tbody>
              {nearMisses.map((r) => (
                <tr key={r.key} className="tnum border-b border-line">
                  <td className={td}>{r.key}</td>
                  <td className={`${td} text-right text-ink-3`}>seen {fmtInt(r.impressions)}</td>
                  <td className={`${td} text-right`}>spot {r.position.toFixed(1)}</td>
                  <td className="py-2 text-right">
                    <form action={addKeyword}>
                      <input type="hidden" name="client_id" value={client.id} />
                      <input type="hidden" name="keyword" value={r.key} />
                      <button type="submit" className="text-[12px] text-ink-3 hover:text-ink">
                        Track
                      </button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}

      <SectionTitle note="Numbers from Search Console, last 28 days">Tracked keywords</SectionTitle>
      <form action={addKeyword} className="flex max-w-2xl items-end gap-2 py-3">
        <input type="hidden" name="client_id" value={client.id} />
        <Label text="Keywords (comma or one per line)" className="flex-1">
          <input name="keyword" required className={field} />
        </Label>
        <SubmitButton>Track</SubmitButton>
      </form>
      {keywords.length > 0 && (
        <table className="w-full text-left text-[13px]">
          <thead className="text-ink-3">
            <tr className="border-b border-line">
              <th className={th}>Keyword</th>
              <th className={`${th} text-right`}>Avg spot</th>
              <th className={`${th} text-right`}>Clicks</th>
              <th className={`${th} text-right`}>Seen</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {keywords.map((k) => {
              const g = byQuery.get(k.keyword.toLowerCase());
              return (
                <tr key={k.id} className="tnum border-b border-line">
                  <td className={td}>{k.keyword}</td>
                  <td className={cn(td, "text-right", g && g.position <= 3 ? "text-good" : g && g.position > 10 ? "text-warn" : "")}>{g ? g.position.toFixed(1) : <span className="text-ink-3">not showing</span>}</td>
                  <td className={`${td} text-right`}>{g ? fmtInt(g.clicks) : ""}</td>
                  <td className={`${td} text-right`}>{g ? fmtInt(g.impressions) : ""}</td>
                  <td className="py-2 text-right">
                    <DeleteForm action={deleteKeyword} fields={{ id: k.id }} what={`"${k.keyword}"`} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <SectionTitle>Page check</SectionTitle>
      <PageCheckForm defaultUrl={site} />

      <SectionTitle>Competitors</SectionTitle>
      <form action={addCompetitor} className="grid max-w-3xl gap-2 py-3 sm:grid-cols-[1fr_1.4fr_auto] sm:items-end">
        <input type="hidden" name="client_id" value={client.id} />
        <Label text="Website">
          <input name="domain" required className={field} />
        </Label>
        <Label text="Notes">
          <input name="notes" className={field} />
        </Label>
        <SubmitButton>Add</SubmitButton>
      </form>
      {competitors.length > 0 && (
        <ul>
          {competitors.map((c) => (
            <li key={c.id} className="flex items-baseline justify-between gap-3 border-b border-line py-2 text-[13px]">
              <span>
                <a href={`https://${c.domain}`} target="_blank" rel="noreferrer" className="font-medium hover:text-accent">
                  {c.domain}
                </a>
                {c.notes && <span className="ml-3 text-ink-2">{c.notes}</span>}
              </span>
              <DeleteForm action={deleteCompetitor} fields={{ id: c.id }} what={c.domain} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
