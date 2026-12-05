import { AdminTopbar } from "@/components/app/admin/topbar";
import { ClientFilter, DeleteForm, Label, NoClients, SectionTitle, SubmitButton, field, pickClient, td, th } from "@/components/app/admin/kit";
import { addCitation, addReview, deleteCitation, deleteGbp, deleteReview, replyReview, saveGbp, toggleCitation } from "@/app/actions/admin";
import { requireAdmin } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";
import { list } from "@/lib/app/data/store";
import type { GbpMetric, Review } from "@/lib/app/data/types";
import { fmtDay, fmtInt } from "@/lib/app/format";

export const metadata = { title: "Local" };

type Citation = { id: string; directory: string; url: string | null; nap_match: boolean | null; issues: string | null; checked_at: string | null };

const DIRECTORIES = ["Google Business Profile", "Bing Places", "Apple Business Connect", "Yelp", "Facebook", "Nextdoor", "BBB", "Angi", "HomeAdvisor", "Thumbtack", "Yellow Pages", "Manta"];

export default async function LocalPage({ searchParams }: { searchParams: Promise<{ client?: string }> }) {
  const viewer = await requireAdmin();
  const { client: slug } = await searchParams;
  const clients = await listClients(viewer);
  const client = pickClient(clients, slug);
  if (!client)
    return (
      <div>
        <AdminTopbar title="Local" />
        <NoClients />
      </div>
    );
  const f = [["client_id", "eq", client.id]] as [string, "eq", string][];
  const [reviews, gbp, citations] = await Promise.all([
    list<Review>(viewer, "reviews", { filters: f, order: ["created_at", "desc"] }),
    list<GbpMetric>(viewer, "gbp_metrics", { filters: f, order: ["date", "desc"], limit: 60 }),
    list<Citation>(viewer, "citations", { filters: f, order: ["directory", "asc"] }),
  ]);
  const avg = reviews.length ? reviews.reduce((t, r) => t + r.rating, 0) / reviews.length : null;
  const unanswered = reviews.filter((r) => !r.reply).length;
  const missing = DIRECTORIES.filter((d) => !citations.some((c) => c.directory === d));

  return (
    <div>
      <AdminTopbar title="Local">
        <ClientFilter clients={clients} current={client.slug} path="/admin/local" />
      </AdminTopbar>

      <SectionTitle note={avg ? `${avg.toFixed(1)} stars from ${reviews.length} · ${unanswered} without a reply` : undefined}>Reviews</SectionTitle>
      <details className="border-b border-line py-3">
        <summary className="cursor-pointer text-[13px] font-medium">Add a review</summary>
        <form action={addReview} className="mt-3 grid gap-2 sm:grid-cols-[1fr_90px_150px]">
          <input type="hidden" name="client_id" value={client.id} />
          <Label text="Reviewer">
            <input name="author" className={field} />
          </Label>
          <Label text="Stars">
            <select name="rating" defaultValue="5" className={field}>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </Label>
          <Label text="Date">
            <input type="date" name="created_at" className={field} />
          </Label>
          <Label text="What they wrote" className="sm:col-span-3">
            <textarea name="text" rows={2} className={field} />
          </Label>
          <div>
            <SubmitButton>Save review</SubmitButton>
          </div>
        </form>
      </details>
      {reviews.length === 0 ? (
        <p className="mt-3 text-ink-3">No reviews logged yet.</p>
      ) : (
        <ul>
          {reviews.map((r) => (
            <li key={r.id} className="border-b border-line py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p>
                  <span className={r.rating <= 3 ? "font-medium text-bad" : "font-medium text-warn"}>{"★".repeat(r.rating)}</span>
                  <span className="ml-2 font-medium">{r.author ?? "Anonymous"}</span>
                  <span className="tnum ml-2 text-[12px] text-ink-3">{fmtDay(r.created_at)}</span>
                </p>
                <DeleteForm action={deleteReview} fields={{ id: r.id }} what="this review" />
              </div>
              {r.text && <p className="mt-1 max-w-3xl text-ink-2">{r.text}</p>}
              <form action={replyReview} className="mt-2 flex max-w-3xl gap-2">
                <input type="hidden" name="id" value={r.id} />
                <input name="reply" defaultValue={r.reply ?? ""} placeholder="Your reply (paste what you posted on Google)" className={`${field} mt-0`} />
                <SubmitButton variant="ghost">{r.reply ? "Update" : "Save reply"}</SubmitButton>
              </form>
            </li>
          ))}
        </ul>
      )}

      <SectionTitle note="From the Performance tab in Google Business Profile, one row per month">Google Business Profile numbers</SectionTitle>
      <form action={saveGbp} className="grid gap-2 border-b border-line py-3 sm:grid-cols-7 sm:items-end">
        <input type="hidden" name="client_id" value={client.id} />
        <Label text="Month">
          <input type="month" name="date" required className={field} />
        </Label>
        <Label text="Rating">
          <input name="rating" inputMode="decimal" className={field} placeholder="4.8" />
        </Label>
        <Label text="Reviews">
          <input name="review_count" inputMode="numeric" className={field} />
        </Label>
        <Label text="Calls">
          <input name="calls" inputMode="numeric" className={field} />
        </Label>
        <Label text="Directions">
          <input name="direction_requests" inputMode="numeric" className={field} />
        </Label>
        <Label text="Website clicks">
          <input name="website_clicks" inputMode="numeric" className={field} />
        </Label>
        <SubmitButton>Save month</SubmitButton>
      </form>
      {gbp.length > 0 && (
        <table className="w-full text-left text-[13px]">
          <thead className="text-ink-3">
            <tr className="border-b border-line">
              {["Month", "Rating", "Reviews", "Calls", "Directions", "Website clicks", ""].map((h) => (
                <th key={h} className={th}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {gbp.map((g) => (
              <tr key={g.date} className="tnum border-b border-line">
                <td className={td}>{new Date(`${g.date.slice(0, 7)}-15`).toLocaleString("en-US", { month: "short", year: "numeric" })}</td>
                <td className={td}>{g.rating ?? ""}</td>
                <td className={td}>{g.review_count ?? ""}</td>
                <td className={td}>{g.calls != null ? fmtInt(g.calls) : ""}</td>
                <td className={td}>{g.direction_requests != null ? fmtInt(g.direction_requests) : ""}</td>
                <td className={td}>{g.website_clicks != null ? fmtInt(g.website_clicks) : ""}</td>
                <td className="py-2 text-right">
                  <DeleteForm action={deleteGbp} fields={{ client_id: client.id, date: g.date }} what="this month's numbers" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      <SectionTitle note={`${citations.filter((c) => c.nap_match).length} of ${citations.length} match your name, address and phone`}>Directory listings</SectionTitle>
      <form action={addCitation} className="grid gap-2 border-b border-line py-3 sm:grid-cols-[200px_1fr_1fr_auto_auto] sm:items-end">
        <input type="hidden" name="client_id" value={client.id} />
        <Label text="Directory">
          <input name="directory" required list="directories" className={field} />
          <datalist id="directories">
            {missing.map((d) => (
              <option key={d} value={d} />
            ))}
          </datalist>
        </Label>
        <Label text="Listing link">
          <input name="url" className={field} />
        </Label>
        <Label text="Problems">
          <input name="issues" className={field} placeholder="Old phone number" />
        </Label>
        <label className="flex items-center gap-1.5 pb-1.5 text-[12px]">
          <input type="checkbox" name="nap_match" className="accent-ink" /> Details match
        </label>
        <SubmitButton>Add</SubmitButton>
      </form>
      {citations.length > 0 && (
        <table className="w-full text-left text-[13px]">
          <tbody>
            {citations.map((c) => (
              <tr key={c.id} className="border-b border-line">
                <td className={`${td} font-medium`}>{c.url ? <a href={c.url} target="_blank" rel="noreferrer" className="hover:text-accent">{c.directory}</a> : c.directory}</td>
                <td className={`${td} text-ink-2`}>{c.issues}</td>
                <td className={td}>
                  <form action={toggleCitation}>
                    <input type="hidden" name="id" value={c.id} />
                    <input type="hidden" name="nap_match" value={c.nap_match ? "false" : "true"} />
                    <button type="submit" className={c.nap_match ? "text-good" : "text-bad"}>
                      {c.nap_match ? "Matches" : "Needs fixing"}
                    </button>
                  </form>
                </td>
                <td className={`${td} tnum text-ink-3`}>{c.checked_at ? `checked ${fmtDay(c.checked_at)}` : ""}</td>
                <td className="py-2 text-right">
                  <DeleteForm action={deleteCitation} fields={{ id: c.id }} what="this listing" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {missing.length > 0 && <p className="mt-3 text-[12px] text-ink-3">Not tracked yet: {missing.join(", ")}.</p>}
    </div>
  );
}
