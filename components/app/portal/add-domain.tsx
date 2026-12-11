"use client";

import { useActionState } from "react";
import { addDomain } from "@/app/actions/portal";
import { Button } from "@/components/app/ui/button";

/** One box: type a website, add it. Works for the first one and every one after. */
export function AddDomainForm() {
  const [state, action, pending] = useActionState(addDomain, {});
  return (
    <form action={action} className="grid max-w-xl gap-3">
      <label htmlFor="domain" className="text-[15px] font-medium">
        Add a domain
      </label>
      <div className="flex gap-2">
        <input
          id="domain"
          name="domain"
          required
          autoCapitalize="none"
          autoComplete="url"
          inputMode="url"
          placeholder="yourbusiness.com"
          className="block w-full rounded-xl border border-ink/15 bg-surface px-4 py-3 text-[16px] placeholder:text-ink-3 focus:border-ink focus:outline-none"
        />
        <Button type="submit" disabled={pending}>
          {pending ? "Adding..." : "Add"}
        </Button>
      </div>
      {state.error && (
        <p role="alert" className="text-[15px] text-bad">
          {state.error}
        </p>
      )}
      {state.message && (
        <p role="status" className="text-[15px] text-ink-2">
          {state.message}
        </p>
      )}
    </form>
  );
}
