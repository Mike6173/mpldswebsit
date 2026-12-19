import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/app/auth/shell";
import { EmailCodeForm, ForgotPasswordForm, SignInForm } from "@/components/app/auth/forms";
import { Button } from "@/components/app/ui/button";
import { demoSignIn } from "@/app/actions/auth";
import { getViewer } from "@/lib/app/auth";
import { isDemoMode } from "@/lib/app/env";
import { demoData } from "@/lib/app/demo";

export const metadata = { title: "Client login", robots: { index: false, follow: false } };

type Search = Promise<{ forgot?: string; create?: string; password?: string }>;

export default function LoginPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Login searchParams={searchParams} />
    </Suspense>
  );
}

const link = "text-ink-2 underline underline-offset-4 hover:text-ink";

async function Login({ searchParams }: { searchParams: Search }) {
  const viewer = await getViewer();
  if (viewer) redirect(viewer.role === "admin" ? "/admin" : "/portal");
  const { forgot, create, password } = await searchParams;

  if (create) {
    return (
      <AuthShell
        title="Create account"
        footer={
          <Link href="/login" className={link}>
            Back to sign in
          </Link>
        }
      >
        <p className="mb-8 text-[17px] leading-relaxed text-ink-2">Just your email. I&apos;ll send a 6-digit code to confirm it&apos;s you. Once you&apos;re in, I connect your website to your account.</p>
        <EmailCodeForm button="Create account" />
      </AuthShell>
    );
  }

  if (forgot) {
    return (
      <AuthShell
        title="Forgot your password?"
        footer={
          <Link href="/login" className={link}>
            Back to sign in
          </Link>
        }
      >
        <p className="mb-8 text-[17px] leading-relaxed text-ink-2">Enter your email and I&apos;ll send you a link to pick a new one.</p>
        <ForgotPasswordForm />
      </AuthShell>
    );
  }

  if (password) {
    return (
      <AuthShell
        title="Sign in with a password"
        footer={
          <Link href="/login" className={link}>
            Use an email code instead
          </Link>
        }
      >
        <SignInForm />
        <p className="mt-6 text-[15px]">
          <Link href="/login?forgot=1" className={link}>
            Forgot your password?
          </Link>
        </p>
      </AuthShell>
    );
  }

  const seed = isDemoMode() ? await demoData() : null;
  return (
    <AuthShell title="Client login">
      <p className="mb-8 text-[17px] leading-relaxed text-ink-2">Enter your email and I&apos;ll send you a 6-digit code. No password needed.</p>
      <EmailCodeForm />
      <p className="mt-8 text-[15px] text-ink-3">
        New here?{" "}
        <Link href="/login?create=1" className={link}>
          Create account
        </Link>
      </p>
      <p className="mt-3 text-[15px] text-ink-3">
        <Link href="/login?password=1" className={link}>
          Sign in with a password
        </Link>
      </p>
      {seed && <DemoAccounts seed={seed} />}
    </AuthShell>
  );
}

function DemoAccounts({ seed }: { seed: Awaited<ReturnType<typeof demoData>> }) {
  const people = new Map<string, { label: string; note: string }>();
  for (const u of seed.clientUsers) {
    const biz = seed.clients.find((c) => c.id === u.client_id)?.name ?? "";
    const prev = people.get(u.user_id);
    people.set(u.user_id, { label: u.full_name, note: prev ? `${prev.note}, ${biz}` : biz });
  }
  const rows = [...[...people].map(([who, p]) => ({ who, ...p })), { who: "admin", label: "Mike Lopez", note: "Admin console" }];
  return (
    <section aria-labelledby="demo-h" className="mt-14 border-t border-ink/15 pt-6">
      <h2 id="demo-h" className="text-lg">
        Demo accounts
      </h2>
      <p className="mt-1 text-[14px] text-ink-3">No Supabase keys are set, so this runs on sample data.</p>
      <ul className="mt-4 border-t border-ink/15">
        {rows.map((u) => (
          <li key={u.who} className="flex items-center justify-between gap-4 border-b border-ink/15 py-3">
            <div>
              <p className="font-medium">{u.label}</p>
              <p className="text-[14px] text-ink-3">{u.note}</p>
            </div>
            <form action={demoSignIn}>
              <input type="hidden" name="who" value={u.who} />
              <Button type="submit" variant="ghost" size="sm">
                Sign in
              </Button>
            </form>
          </li>
        ))}
      </ul>
    </section>
  );
}
