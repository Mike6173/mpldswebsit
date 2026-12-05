import Link from "next/link";
import { DeleteForm, Label, SectionTitle, SubmitButton, field, td, th } from "@/components/app/admin/kit";
import { PageCheckForm } from "@/components/app/admin/page-check-form";
import { addAiCheck, addCompetitor, addKeyword, deleteAiCheck, deleteCompetitor, deleteKeyword } from "@/app/actions/admin";
import { list } from "@/lib/app/data/store";
import { getSearchTop } from "@/lib/app/data/search";
import { fmtDay, fmtInt } from "@/lib/app/format";
import { cn } from "@/lib/utils";
import { clientHref, fieldFilter, type TabProps } from "./shared";

type Keyword = { id: string; keyword: string; location: string | null };
type Competitor = { id: string; domain: string; notes: string | null };
type Check = { id: string; engine: string; prompt: string; mentioned: boolean; position: number | null; competitors_mentioned: string[]; snippet: string | null; checked_at: string };

const RANGES = [7, 28, 90];
const ENGINES: [string, string][] = [
  ["chatgpt", "ChatGPT"],
  ["google_ai_overview", "Google AI Overview"],
  ["gemini", "Gemini"],
  ["perplexity", "Perplexity"],
  ["claude", "Claude"],
];
const engineName = (e: string) => ENGINES.find(([k]) => k === e)?.[1] ?? e;

export async function SearchTab({ viewer, client, sp }: TabProps) {
  const days = RANGES.includes(Number(sp.days)) ? Number(sp.days) : 28;
  const view = sp.view === "pages" ? "page" : "query";
  const f = fieldFilter(client.id);
  const [top, allQueries, keywords, competitors, checks] = await Promise.all([
    getSearchTop(viewer, client.id, days, view, 100),
    getSearchTop(viewer, client.id, 28, "query", 1000),
    list<Keyword>(viewer, "keywords", { filters: f, order: ["keyword", "asc"] }),
    list<Competitor>(viewer, "competitors", { filters: f, order: ["domain", "asc"] }),
    list<Check>(viewer, "ai_visibility_checks", { filters: f, order: ["checked_at", "desc"] }),
  ]);
  const byQuery = new Map(allQueries.rows.map((r) => [r.key.toLowerCase(), r]));
  // Close to page one: lots of people seeing it, but sitting just past the top results
  const nearMisses = allQueries.rows.filter((r) => r.position >= 8 && r.position <= 20 && r.impressions >= 20).sort((a, b) => b.impressions - a.impressions).slice(0, 15);
  const href = (p: Record<string, string | number>) => clientHref(client.slug, "search", { days, view: view === "page" ? "pages" : "searches", ...p });
  const tab = (active: boolean) => cn("border-b-2 pb-1.5", active ? "border-ink font-medium text-ink" : "border-transparent text-ink-3 hover:text-ink");
  const site = client.website_url ?? undefined;
  const town = client.service_area[0] ?? "my town";
  const trade = client.industry?.toLowerCase() ?? "service";
  const aiCompetitors = new Map<string, number>();
  for (const c of checks) for (const name of c.competitors_mentioned) aiCompetitors.set(name, (aiCompetitors.get(name) ?? 0) + 1);

  return (
    <div>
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
      <SectionTitle note="ChatGPT, Google AI, Gemini, Perplexity, Claude">Showing up in AI answers</SectionTitle>
      <p className="mt-3 max-w-3xl text-ink-2">
        Ask each assistant what a customer would ask, like &ldquo;best {trade} company in {town}&rdquo;, and log whether {client.name} came up. Do it monthly to see the trend.
      </p>

      <div className="mt-4 grid grid-cols-2 border-t border-line sm:grid-cols-5">
        {ENGINES.map(([k, label]) => {
          const mine = checks.filter((c) => c.engine === k);
          const hit = mine.filter((c) => c.mentioned).length;
          return (
            <div key={k} className="border-b border-line py-3 pr-4">
              <p className="text-[12px] text-ink-3">{label}</p>
              <p className="tnum mt-1 text-[20px] font-semibold">{mine.length ? `${Math.round((hit / mine.length) * 100)}%` : "No checks"}</p>
              {mine.length > 0 && <p className="text-[12px] text-ink-3">named in {hit} of {mine.length}</p>}
            </div>
          );
        })}
      </div>

      
      <form action={addAiCheck} className="grid gap-2 border-b border-line py-3 sm:grid-cols-[170px_1fr_120px_90px]">
        <input type="hidden" name="client_id" value={client.id} />
        <Label text="Assistant">
          <select name="engine" className={field}>
            {ENGINES.map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </Label>
        <Label text="What you asked">
          <input name="prompt" required className={field} defaultValue={`Best ${trade} company in ${town}`} />
        </Label>
        <Label text="Date">
          <input type="date" name="checked_at" className={field} />
        </Label>
        <Label text="Spot in list">
          <input name="position" inputMode="numeric" className={field} />
        </Label>
        <Label text="Other businesses it named (comma separated)" className="sm:col-span-2">
          <input name="competitors" className={field} />
        </Label>
        <Label text="What it said about the client" className="sm:col-span-2">
          <input name="snippet" className={field} />
        </Label>
        <label className="flex items-center gap-1.5 text-[13px]">
          <input type="checkbox" name="mentioned" className="accent-ink" /> {client.name} was named
        </label>
        <div>
          <SubmitButton>Save check</SubmitButton>
        </div>
      </form>

      {aiCompetitors.size > 0 && (
        <p className="mt-3 text-[13px] text-ink-2">
          Named instead most often: {[...aiCompetitors].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([n, c]) => `${n} (${c})`).join(", ")}
        </p>
      )}

      {checks.length > 0 && (
        <table className="mt-3 w-full text-left text-[13px]">
          <thead className="text-ink-3">
            <tr className="border-b border-line">
              {["Date", "Assistant", "Question", "Named?", "Others named", ""].map((h) => (
                <th key={h} className={th}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {checks.map((c) => (
              <tr key={c.id} className="border-b border-line">
                <td className={`${td} tnum text-ink-3`}>{fmtDay(c.checked_at)}</td>
                <td className={td}>{engineName(c.engine)}</td>
                <td className={td}>
                  {c.prompt}
                  {c.snippet && <span className="block text-ink-3">{c.snippet}</span>}
                </td>
                <td className={`${td} ${c.mentioned ? "text-good" : "text-bad"}`}>{c.mentioned ? `Yes${c.position ? `, #${c.position}` : ""}` : "No"}</td>
                <td className={`${td} text-ink-2`}>{c.competitors_mentioned.join(", ")}</td>
                <td className="py-2 text-right">
                  <DeleteForm action={deleteAiCheck} fields={{ id: c.id }} what="this check" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
