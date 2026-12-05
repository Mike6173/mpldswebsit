import { AdminTopbar } from "@/components/app/admin/topbar";
import { ClientFilter, DeleteForm, Label, NoClients, SectionTitle, SubmitButton, field, pickClient, td, th } from "@/components/app/admin/kit";
import { addAiCheck, deleteAiCheck } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";
import { list } from "@/lib/app/data/store";
import { fmtDay } from "@/lib/app/format";

export const metadata = { title: "AI Visibility" };

type Check = { id: string; engine: string; prompt: string; mentioned: boolean; position: number | null; competitors_mentioned: string[]; snippet: string | null; checked_at: string };

const ENGINES: [string, string][] = [
  ["chatgpt", "ChatGPT"],
  ["google_ai_overview", "Google AI Overview"],
  ["gemini", "Gemini"],
  ["perplexity", "Perplexity"],
  ["claude", "Claude"],
];
const engineName = (e: string) => ENGINES.find(([k]) => k === e)?.[1] ?? e;

export default async function AiVisibilityPage({ searchParams }: { searchParams: Promise<{ client?: string }> }) {
  const viewer = await requireAdmin();
  const { client: slug } = await searchParams;
  const clients = await listClients(viewer);
  const client = pickClient(clients, slug);
  if (!client)
    return (
      <div>
        <AdminTopbar title="AI Visibility" />
        <NoClients />
      </div>
    );
  const checks = await list<Check>(viewer, "ai_visibility_checks", { filters: [["client_id", "eq", client.id]], order: ["checked_at", "desc"] });
  const town = client.service_area[0] ?? "my town";
  const trade = client.industry?.toLowerCase() ?? "service";
  const competitors = new Map<string, number>();
  for (const c of checks) for (const name of c.competitors_mentioned) competitors.set(name, (competitors.get(name) ?? 0) + 1);

  return (
    <div>
      <AdminTopbar title="AI Visibility">
        <ClientFilter clients={clients} current={client.slug} path="/admin/ai-visibility" />
      </AdminTopbar>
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

      <SectionTitle>Log a check</SectionTitle>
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

      {competitors.size > 0 && (
        <p className="mt-3 text-[13px] text-ink-2">
          Named instead most often: {[...competitors].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([n, c]) => `${n} (${c})`).join(", ")}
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
