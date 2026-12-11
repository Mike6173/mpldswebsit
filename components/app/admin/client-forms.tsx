"use client";

import { useActionState, useEffect, useRef } from "react";
import {
  addClientLogin,
  createProfile,
  editProfile,
  type AdminFormState,
} from "@/app/actions/clients";
import { crmButton } from "@/components/app/admin/crm";
import { cn } from "@/lib/utils";

// Same look as `field` in kit.tsx (kit imports this file, so it can't be imported back)
const input =
  "mt-1 block w-full rounded-md border border-crm-line bg-surface px-2.5 py-1.5 text-[13px] text-ink placeholder:text-ink-3 focus:border-st-new focus:outline-none focus:ring-2 focus:ring-st-new/15";

function Status({ state }: { state: AdminFormState }) {
  if (state.error)
    return (
      <p role="alert" className="text-[13px] text-bad">
        {state.error}
      </p>
    );
  if (state.message)
    return (
      <p role="status" className="text-[13px] text-good">
        {state.message}
      </p>
    );
  return null;
}

export function NewProfileForm() {
  const [state, action, pending] = useActionState(createProfile, {});
  return (
    <form action={action} className="grid max-w-md gap-4">
      <label className="text-[13px] font-medium">
        Business name
        <input
          name="name"
          required
          maxLength={120}
          className={input}
          placeholder="Business name"
        />
      </label>
      <label className="text-[13px] font-medium">
        Website
        <input
          name="website"
          required
          className={input}
          placeholder="theirbusiness.com"
          inputMode="url"
          autoCapitalize="none"
        />
      </label>
      <label className="text-[13px] font-medium">
        Industry <span className="font-normal text-ink-3">(optional)</span>
        <input
          name="industry"
          maxLength={80}
          className={input}
          placeholder="Their trade"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className={cn(
          crmButton.primary,
          "disabled:opacity-60",
          "justify-self-start",
        )}
      >
        {pending ? "Saving..." : "Create profile"}
      </button>
      <Status state={state} />
    </form>
  );
}

export function AddLoginForm({ clientId }: { clientId: string }) {
  const [state, action, pending] = useActionState(addClientLogin, {});
  const ref = useRef<HTMLFormElement>(null);
  const was = useRef(false);
  useEffect(() => {
    if (was.current && !pending && state.message) ref.current?.reset();
    was.current = pending;
  }, [pending, state]);
  return (
    <form ref={ref} action={action} className="grid gap-3">
      <input type="hidden" name="client_id" value={clientId} />
      <div className="grid gap-3 sm:grid-cols-[160px_1fr_auto] sm:items-end">
        <label className="text-[13px] font-medium">
          First name
          <input
            name="first_name"
            required
            maxLength={60}
            className={input}
            placeholder="First name"
          />
        </label>
        <label className="text-[13px] font-medium">
          Email
          <input
            name="email"
            type="email"
            required
            className={input}
            placeholder="name@theirbusiness.com"
            autoCapitalize="none"
          />
        </label>
        <button
          type="submit"
          disabled={pending}
          className={cn(crmButton.primary, "disabled:opacity-60")}
        >
          {pending ? "Adding..." : "Add and email them"}
        </button>
      </div>
      <Status state={state} />
    </form>
  );
}

/** Small form button that asks first */
export function ConfirmButton({
  label,
  question,
  className,
}: {
  label: string;
  question: string;
  className?: string;
}) {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!confirm(question)) e.preventDefault();
      }}
      className={
        className ??
        "text-[13px] text-ink-3 underline-offset-4 hover:text-ink hover:underline"
      }
    >
      {label}
    </button>
  );
}

export function EditClientForm({
  client,
}: {
  client: {
    id: string;
    name: string;
    website: string;
    industry: string;
    status: string;
    area: string;
  };
}) {
  const [state, action, pending] = useActionState(editProfile, {});
  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="id" value={client.id} />
      <label className="text-[13px] font-medium">
        Business name
        <input
          name="name"
          defaultValue={client.name}
          required
          maxLength={120}
          className={input}
        />
      </label>
      <label className="text-[13px] font-medium">
        Website
        <input
          name="website"
          defaultValue={client.website}
          className={input}
          autoCapitalize="none"
        />
      </label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-[13px] font-medium">
          Industry
          <input
            name="industry"
            defaultValue={client.industry}
            maxLength={80}
            className={input}
          />
        </label>
        <label className="text-[13px] font-medium">
          Status
          <select name="status" defaultValue={client.status} className={input}>
            <option value="active">Active</option>
            <option value="paused">Paused (no syncing)</option>
            <option value="prospect">Prospect</option>
          </select>
        </label>
      </div>
      <label className="text-[13px] font-medium">
        Towns served{" "}
        <span className="font-normal text-ink-3">(comma separated)</span>
        <input
          name="area"
          defaultValue={client.area}
          className={input}
          placeholder="Marlboro, Manalapan, Freehold"
        />
      </label>
      <button
        type="submit"
        disabled={pending}
        className={cn(
          crmButton.primary,
          "disabled:opacity-60",
          "justify-self-start",
        )}
      >
        {pending ? "Saving..." : "Save details"}
      </button>
      <Status state={state} />
    </form>
  );
}
