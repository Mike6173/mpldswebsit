"use client";

import { useActionState, useEffect, useRef } from "react";
import { addClientLogin, createProfile, type AdminFormState } from "@/app/actions/clients";
import { Button } from "@/components/app/ui/button";

const input =
  "mt-1 block w-full rounded-lg border border-line bg-surface px-3 py-2 text-[14px] text-ink placeholder:text-ink-3 focus:border-ink focus:outline-none";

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
        <input name="name" required maxLength={120} className={input} placeholder="Bayshore Dry-Out Restoration" />
      </label>
      <label className="text-[13px] font-medium">
        Website
        <input name="website" required className={input} placeholder="bayshoredryout.com" inputMode="url" autoCapitalize="none" />
      </label>
      <label className="text-[13px] font-medium">
        Industry <span className="font-normal text-ink-3">(optional)</span>
        <input name="industry" maxLength={80} className={input} placeholder="Water damage restoration" />
      </label>
      <Button type="submit" size="sm" disabled={pending} className="justify-self-start">
        {pending ? "Saving..." : "Create profile"}
      </Button>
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
          <input name="first_name" required maxLength={60} className={input} placeholder="Dana" />
        </label>
        <label className="text-[13px] font-medium">
          Email
          <input name="email" type="email" required className={input} placeholder="dana@theirbusiness.com" autoCapitalize="none" />
        </label>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Adding..." : "Add and email them"}
        </Button>
      </div>
      <Status state={state} />
    </form>
  );
}

/** Small form button that asks first */
export function ConfirmButton({ label, question, className }: { label: string; question: string; className?: string }) {
  return (
    <button
      type="submit"
      onClick={(e) => {
        if (!confirm(question)) e.preventDefault();
      }}
      className={className ?? "text-[13px] text-ink-3 underline-offset-4 hover:text-ink hover:underline"}
    >
      {label}
    </button>
  );
}
