"use client";

import { useActionState } from "react";
import { importProperties, linkProperty, syncNow, type GoogleState } from "@/app/actions/google";
import { Button } from "@/components/app/ui/button";

function Status({ state }: { state: GoogleState }) {
  if (state.error) return <p role="alert" className="text-[13px] text-bad">{state.error}</p>;
  if (state.message) return <p role="status" className="text-[13px] text-good">{state.message}</p>;
  return null;
}

export interface SiteRow {
  siteUrl: string;
  label: string;
  permission: string;
  linkedClientId: string | null;
}

export function SitesTable({ sites, clients }: { sites: SiteRow[]; clients: { id: string; name: string; gsc_property: string | null }[] }) {
  const [state, action, pending] = useActionState(importProperties, {});
  const unlinked = sites.filter((s) => !s.linkedClientId);
  return (
    <div>
      <form id="import-sites" action={action} />
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-[13px]">
          <thead className="text-ink-3">
            <tr className="border-b border-line">
              <th className="w-8 py-2 pr-2 font-medium">
                <span className="sr-only">Add</span>
              </th>
              <th className="py-2 pr-4 font-medium">Search Console site</th>
              <th className="py-2 pr-4 font-medium">Your access</th>
              <th className="py-2 font-medium">Client profile</th>
            </tr>
          </thead>
          <tbody>
            {sites.map((s) => (
              <tr key={s.siteUrl} className="border-b border-line">
                <td className="py-2 pr-2">
                  {!s.linkedClientId && (
                    <input form="import-sites" type="checkbox" name="site" value={s.siteUrl} defaultChecked aria-label={`Add ${s.label}`} className="size-4 accent-ink" />
                  )}
                </td>
                <td className="py-2 pr-4">
                  <span className="font-medium">{s.label}</span>
                  <span className="ml-2 font-mono text-[11px] text-ink-3">{s.siteUrl}</span>
                </td>
                <td className="py-2 pr-4 text-ink-3">{s.permission.replace("site", "").replace(/([A-Z])/g, " $1").trim()}</td>
                <td className="py-2">
                  <form action={linkProperty}>
                    <input type="hidden" name="site" value={s.siteUrl} />
                    <select
                      name="client_id"
                      defaultValue={s.linkedClientId ?? ""}
                      key={s.linkedClientId ?? "none"}
                      onChange={(e) => e.target.value && e.target.form?.requestSubmit()}
                      className="max-w-[240px] rounded-lg border border-line bg-surface px-2 py-1 text-[13px]"
                    >
                      <option value="">Not linked</option>
                      {clients.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {unlinked.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="submit" form="import-sites" size="sm" disabled={pending}>
            {pending ? "Adding..." : "Add ticked sites as client profiles"}
          </Button>
          <span className="text-[13px] text-ink-3">Or pick an existing profile in the right column to link a site to it.</span>
        </div>
      )}
      <div className="mt-2">
        <Status state={state} />
      </div>
    </div>
  );
}

export function SyncButton() {
  const [state, action, pending] = useActionState(syncNow, {});
  return (
    <form action={action} className="flex flex-wrap items-center gap-3">
      <Button type="submit" size="sm" variant="ghost" disabled={pending}>
        {pending ? "Syncing (can take a minute)..." : "Sync now"}
      </Button>
      <Status state={state} />
    </form>
  );
}
