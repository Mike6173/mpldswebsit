"use client";

import { useActionState } from "react";
import { requestPasswordReset, resendAdminCode, setPassword, signIn, submitAdminCode, type FormState } from "@/app/actions/auth";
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

export function SignInForm() {
  const [state, action, pending] = useActionState(signIn, {});
  return (
    <form action={action} className="grid gap-5">
      <Field id="email" name="email" type="email" label="Email" autoComplete="username" required autoCapitalize="none" />
      <Field id="password" name="password" type="password" label="Password" autoComplete="current-password" required />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Signing in..." : "Sign in"}
      </Button>
      <Status state={state} />
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, {});
  return (
    <form action={action} className="grid gap-5">
      <Field id="email" name="email" type="email" label="Email" autoComplete="username" required autoCapitalize="none" />
      <Button type="submit" size="lg" disabled={pending || state.ok}>
        {pending ? "Sending..." : "Email me a reset link"}
      </Button>
      <Status state={state} />
    </form>
  );
}

export function SetPasswordForm({ tokenHash, label }: { tokenHash: string; label: string }) {
  const [state, action, pending] = useActionState(setPassword, {});
  return (
    <form action={action} className="grid gap-5">
      <input type="hidden" name="token_hash" value={tokenHash} />
      <Field
        id="password"
        name="password"
        type="password"
        label="New password"
        autoComplete="new-password"
        minLength={10}
        required
        hint="At least 10 characters."
      />
      <Field id="confirm" name="confirm" type="password" label="Type it again" autoComplete="new-password" minLength={10} required />
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? "Saving..." : label}
      </Button>
      <Status state={state} />
    </form>
  );
}

export function AdminCodeForm() {
  const [state, action, pending] = useActionState(submitAdminCode, {});
  const [resendState, resend, resending] = useActionState(resendAdminCode, {});
  return (
    <div className="grid gap-5">
      <form action={action} className="grid gap-5">
        <Field
          id="code"
          name="code"
          label="Code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9 ]*"
          maxLength={7}
          required
          autoFocus
          className="[&_input]:font-mono [&_input]:text-[22px] [&_input]:tracking-[0.3em]"
        />
        <Button type="submit" size="lg" disabled={pending}>
          {pending ? "Checking..." : "Continue"}
        </Button>
        <Status state={state} />
      </form>
      <form action={resend}>
        <button type="submit" disabled={resending} className="text-[15px] text-ink-2 underline underline-offset-4 hover:text-ink disabled:opacity-50">
          {resending ? "Sending..." : "Send a new code"}
        </button>
      </form>
      <Status state={resendState} />
    </div>
  );
}
