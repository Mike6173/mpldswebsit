"use client";

import { useActionState } from "react";
import { sendMagicLink, signInAdmin, type FormState } from "@/app/actions/auth";
import { Button } from "@/components/app/ui/button";
import { Field } from "@/components/app/ui/field";

function Status({ state }: { state: FormState }) {
  if (state.error)
    return (
      <p role="alert" className="text-[15px] text-bad">
        {state.error}
      </p>
    );
  if (state.message)
    return (
      <p role="status" className="text-[15px] text-good">
        {state.message}
      </p>
    );
  return null;
}

export function MagicLinkForm() {
  const [state, action, pending] = useActionState(sendMagicLink, {});
  return (
    <form action={action} className="grid gap-5">
      <Field id="email" name="email" type="email" label="Your email" autoComplete="email" required placeholder="you@yourbusiness.com" />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Sending..." : "Email me a sign-in link"}
      </Button>
      <Status state={state} />
    </form>
  );
}

export function AdminForm() {
  const [state, action, pending] = useActionState(signInAdmin, {});
  return (
    <form action={action} className="grid gap-5">
      <Field id="admin-email" name="email" type="email" label="Email" autoComplete="username" required />
      <Field id="admin-password" name="password" type="password" label="Password" autoComplete="current-password" required />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Signing in..." : "Sign in"}
      </Button>
      <Status state={state} />
    </form>
  );
}
