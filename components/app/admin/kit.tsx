import Link from "next/link";
import { AutoSelect } from "@/components/app/ui/auto-select";
import { ConfirmButton } from "@/components/app/admin/client-forms";
import type { Client } from "@/lib/app/data/types";
import { cn } from "@/lib/utils";

// Shared pieces for the admin work screens (work mode: 14px, 13px tables).

export const field = "mt-1 block w-full rounded-md border border-crm-line bg-surface px-2.5 py-1.5 text-[13px] text-ink placeholder:text-ink-3 focus:border-st-new focus:outline-none focus:ring-2 focus:ring-st-new/15";
export const th = "py-2 pr-4 font-medium";
export const td = "py-2 pr-4 align-top";

export function Label({ text, children, className }: { text: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("block text-[12px] font-medium text-ink-2", className)}>
      {text}
      {children}
    </label>
  );
}

export function SubmitButton({ children, variant = "primary" }: { children: React.ReactNode; variant?: "primary" | "ghost" }) {
  return (
    <button
      type="submit"
      className={cn(
        "inline-flex items-center justify-center rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors",
        variant === "primary" ? "bg-st-new text-white hover:brightness-95" : "border border-crm-line bg-surface text-ink hover:bg-crm-head",
      )}
    >
      {children}
    </button>
  );
}

/** Pick which client a screen shows. Plain GET form, so the URL is shareable. */
export function ClientFilter({ clients, current, path, extra, allowAll }: { clients: Client[]; current: string | null; path: string; extra?: Record<string, string>; allowAll?: boolean }) {
  return (
    <form action={path} method="get" className="flex items-center gap-2 text-[13px]">
      {Object.entries(extra ?? {}).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <label htmlFor="client-filter" className="text-ink-3">
        Client
      </label>
      <AutoSelect id="client-filter" name="client" defaultValue={current ?? ""} key={current ?? "all"} className="rounded-lg border border-line bg-surface px-2 py-1.5">
        {allowAll && <option value="">All clients</option>}
        {clients.map((c) => (
          <option key={c.id} value={c.slug}>
            {c.name}
          </option>
        ))}
      </AutoSelect>
    </form>
  );
}

export function ClientSelect({ clients, defaultValue, required, optional }: { clients: Client[]; defaultValue?: string; required?: boolean; optional?: string }) {
  return (
    <select name="client_id" defaultValue={defaultValue ?? ""} required={required} className={field}>
      {(optional || !required) && <option value="">{optional ?? "No client"}</option>}
      {clients.map((c) => (
        <option key={c.id} value={c.id}>
          {c.name}
        </option>
      ))}
    </select>
  );
}

export function DeleteForm({ action, fields, what }: { action: (f: FormData) => Promise<void>; fields: Record<string, string>; what: string }) {
  return (
    <form action={action}>
      {Object.entries(fields).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <ConfirmButton label="Delete" question={`Delete ${what}? This can't be undone.`} className="text-[12px] text-ink-3 hover:text-bad" />
    </form>
  );
}

export function NoClients() {
  return (
    <p className="mt-6 text-ink-2">
      No client profiles yet.{" "}
      <Link href="/admin/settings" className="underline underline-offset-4">
        Import them from Search Console
      </Link>{" "}
      or{" "}
      <Link href="/admin/clients/new" className="underline underline-offset-4">
        add one
      </Link>
      .
    </p>
  );
}

export function SectionTitle({ children, note }: { children: React.ReactNode; note?: React.ReactNode }) {
  return (
    <div className="mt-6 flex flex-wrap items-baseline justify-between gap-2 border-b border-crm-line pb-2 first:mt-1">
      <h2 className="text-[14px] font-semibold">{children}</h2>
      {note && <span className="text-[12px] text-ink-3">{note}</span>}
    </div>
  );
}

/** Resolve ?client=slug to a client, falling back to the first */
export function pickClient(clients: Client[], slug?: string, fallbackFirst = true) {
  return clients.find((c) => c.slug === slug) ?? (fallbackFirst ? (clients[0] ?? null) : null);
}

export { SOURCES, sourceLabel } from "@/lib/app/sources";
export const LEAD_STATUSES = ["new", "contacted", "booked", "won", "lost"] as const;
