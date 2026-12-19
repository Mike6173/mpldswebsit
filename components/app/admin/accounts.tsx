"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { addClientAccount, addSiteToAccount, type AdminFormState } from "@/app/actions/clients";
import { crmButton } from "@/components/app/admin/crm";
import { field } from "@/components/app/admin/kit";
import { cn } from "@/lib/utils";

// Forms for the All clients page. Each one picks a website: an existing profile,
// or a typed address (reuses a profile with that domain, or makes a new one).

type Pick = { id: string; name: string; domain: string | null };

function Status({ state }: { state: AdminFormState }) {
  if (state.error) return <p role="alert" className="text-[12px] text-bad">{state.error}</p>;
  if (state.message) return <p role="status" className="text-[12px] text-good">{state.message}</p>;
  return null;
}

function WebsitePicker({ clients, website, compact }: { clients: Pick[]; website?: string; compact?: boolean }) {
  const [chosen, setChosen] = useState("");
  return (
    <div className={cn("grid gap-2", compact ? "sm:grid-cols-[minmax(0,14rem)_minmax(0,14rem)]" : "sm:grid-cols-2")}>
      <label className="block text-[12px] font-medium text-ink-2">
        Website
        <select name="client_id" value={chosen} onChange={(e) => setChosen(e.target.value)} className={field}>
          <option value="">New website, type it in</option>
          {clients.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
              {c.domain && c.domain !== c.name ? ` (${c.domain})` : ""}
            </option>
          ))}
        </select>
      </label>
      {!chosen && (
        <label className="block text-[12px] font-medium text-ink-2">
          Address
          <input name="website" defaultValue={website} placeholder="bayshore.com" autoCapitalize="none" className={field} />
        </label>
      )}
    </div>
  );
}

/** Approve a sign-up by connecting their first website */
export function ApproveForm({ userId, clients, asked, name }: { userId: string; clients: Pick[]; asked?: string; name?: string }) {
  const [state, action, pending] = useActionState(addSiteToAccount, {});
  return (
    <form action={action} className="grid gap-2">
      <input type="hidden" name="user_id" value={userId} />
      <div className="grid gap-2 sm:grid-cols-[10rem_1fr] sm:items-end">
        <label className="block text-[12px] font-medium text-ink-2">
          First name
          <input name="first_name" defaultValue={name?.split(" ")[0] ?? ""} maxLength={60} className={field} />
        </label>
        <WebsitePicker clients={clients} website={asked} />
      </div>
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className={crmButton.primary}>
          {pending ? "Approving..." : "Approve"}
        </button>
        <Status state={state} />
      </div>
    </form>
  );
}

/** Give an existing client one more website */
export function AddSiteForm({ userId, clients }: { userId: string; clients: Pick[] }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(addSiteToAccount, {});
  const done = useRef(state);
  useEffect(() => {
    if (state !== done.current && state.message) setOpen(false);
    done.current = state;
  }, [state]);
  if (!open)
    return (
      <div className="flex items-center gap-3">
        <button type="button" onClick={() => setOpen(true)} className="text-[13px] text-st-new hover:underline">
          Add website
        </button>
        <Status state={state} />
      </div>
    );
  return (
    <form action={action} className="grid gap-2 rounded-xl bg-crm-head p-3">
      <input type="hidden" name="user_id" value={userId} />
      <WebsitePicker clients={clients} compact />
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className={crmButton.primary}>
          {pending ? "Adding..." : "Add"}
        </button>
        <button type="button" onClick={() => setOpen(false)} className="text-[13px] text-ink-3 hover:text-ink">
          Cancel
        </button>
        <Status state={state} />
      </div>
    </form>
  );
}

/** Add a client by email with their first website, in one go */
export function AddClientForm({ clients }: { clients: Pick[] }) {
  const [state, action, pending] = useActionState(addClientAccount, {});
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.message) form.current?.reset();
  }, [state]);
  return (
    <form ref={form} action={action} className="grid gap-2">
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="block text-[12px] font-medium text-ink-2">
          Email
          <input name="email" type="email" required autoCapitalize="none" className={field} />
        </label>
        <label className="block text-[12px] font-medium text-ink-2">
          First name
          <input name="first_name" maxLength={60} className={field} />
        </label>
      </div>
      <WebsitePicker clients={clients} />
      <div className="flex items-center gap-3">
        <button type="submit" disabled={pending} className={crmButton.primary}>
          {pending ? "Adding..." : "Add client"}
        </button>
        <Status state={state} />
      </div>
      <p className="text-[12px] text-ink-3">They get an email saying their portal is ready. They sign in with a code, no password.</p>
    </form>
  );
}
