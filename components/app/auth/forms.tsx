"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { requestPasswordReset, resendAdminCode, sendSignInCode, setPassword, signIn, submitAdminCode, verifySignInCode, type CodeState, type FormState } from "@/app/actions/auth";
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

/** Email, then the 6-digit code we email. Used for both signing in and creating an account. */
export function EmailCodeForm({ button = "Email me a code" }: { button?: string }) {
  const [round, setRound] = useState(0);
  return <EmailCodeSteps key={round} button={button} restart={() => setRound((r) => r + 1)} />;
}

function EmailCodeSteps({ button, restart }: { button: string; restart: () => void }) {
  const [sent, send, sending] = useActionState<CodeState, FormData>(sendSignInCode, {});
  const [checked, check, checking] = useActionState<CodeState, FormData>(verifySignInCode, {});
  if (!sent.ok || !sent.email) {
    return (
      <form action={send} className="grid gap-5">
        <Field id="email" name="email" type="email" label="Email" autoComplete="email" required autoCapitalize="none" autoFocus />
        {/* spam trap, hidden from people */}
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
        <Button type="submit" size="lg" disabled={sending}>
          {sending ? "Sending..." : button}
        </Button>
        <Status state={sent} />
      </form>
    );
  }
  return (
    <div className="grid gap-5">
      <p role="status" className="text-[17px] leading-relaxed text-ink-2">
        {sent.message}
      </p>
      <form action={check} className="grid gap-5">
        <input type="hidden" name="email" value={sent.email} />
        <Field
          id="code"
          name="code"
          label="Code"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9 ]*"
          maxLength={11}
          required
          autoFocus
          className="[&_input]:font-mono [&_input]:text-[22px] [&_input]:tracking-[0.3em]"
        />
        <Button type="submit" size="lg" disabled={checking}>
          {checking ? "Checking..." : "Sign in"}
        </Button>
        <Status state={{ error: checked.error }} />
      </form>
      <p className="text-[15px] text-ink-3">
        No email? Check spam, or{" "}
        <button type="button" onClick={restart} className="text-ink-2 underline underline-offset-4 hover:text-ink">
          try again
        </button>
        .
      </p>
    </div>
  );
}

export function SetPasswordForm({ tokenHash, label, kind }: { tokenHash: string; label: string; kind?: string }) {
  const [state, action, pending] = useActionState(setPassword, {});
  if (state.ok)
    return (
      <div className="grid gap-6">
        <p role="status" className="text-[17px] text-good">
          {state.message}
        </p>
        <Link href="/login" className="inline-flex h-12 items-center justify-center rounded-full bg-ink px-6 text-[16px] font-medium text-white hover:bg-ink/85">
          Take me back to sign in
        </Link>
      </div>
    );
  return (
    <form action={action} className="grid gap-5">
      <input type="hidden" name="token_hash" value={tokenHash} />
      {kind && <input type="hidden" name="kind" value={kind} />}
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
