"use client";

import { useActionState } from "react";
import { runPageCheck, type PageCheckState } from "@/app/actions/seo";
import { field } from "@/components/app/admin/kit";

export function PageCheckForm({ defaultUrl }: { defaultUrl?: string }) {
  const [state, action, pending] = useActionState<PageCheckState, FormData>(runPageCheck, {});
  const r = state.result;
  return (
    <div>
      <form action={action} className="flex max-w-2xl gap-2 py-3">
        <input name="url" defaultValue={defaultUrl} required placeholder="Page address" className={`${field} mt-0`} />
        <button type="submit" disabled={pending} className="shrink-0 rounded-full bg-ink px-3.5 py-1.5 text-[13px] font-medium text-white hover:bg-ink/85 disabled:opacity-60">
          {pending ? "Checking..." : "Check page"}
        </button>
      </form>
      {state.error && <p className="text-bad">{state.error}</p>}
      {r && (
        <div className="grid gap-6 border-t border-line pt-3 lg:grid-cols-2">
          <dl className="text-[13px]">
            {(
              [
                ["Address", r.url],
                ["Status", `${r.status} in ${r.ms} ms`],
                ["Title", r.title ? `${r.title} (${r.title.length})` : "None"],
                ["Description", r.description ? `${r.description} (${r.description.length})` : "None"],
                ["H1", r.h1.length ? r.h1.join(" | ") : "None"],
                ["Canonical", r.canonical ?? "None"],
                ["Words", String(r.words)],
                ["Images", `${r.images}, ${r.imagesNoAlt} without alt text`],
                ["Schema", r.schemaTypes.join(", ") || "None"],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[100px_1fr] gap-3 border-b border-line py-1.5">
                <dt className="text-ink-3">{k}</dt>
                <dd className="break-words">{v}</dd>
              </div>
            ))}
          </dl>
          <div>
            <h3 className="text-[13px] font-semibold">{r.problems.length ? `${r.problems.length} things to fix` : "Nothing obvious to fix"}</h3>
            <ul className="mt-1 text-[13px]">
              {r.problems.map((p) => (
                <li key={p} className="border-b border-line py-1.5 text-ink-2">
                  {p}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
