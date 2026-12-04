import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { AdminForm, MagicLinkForm } from "@/components/app/auth/forms";
import { Button } from "@/components/app/ui/button";
import { demoSignIn } from "@/app/actions/auth";
import { getViewer } from "@/lib/app/auth";
import { isDemoMode } from "@/lib/app/env";
import { demoData } from "@/lib/app/demo";

export const metadata = { title: "Client sign-in", robots: { index: false, follow: false } };

type Search = Promise<{ admin?: string; error?: string }>;

export default function LoginPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<div className="min-h-dvh" />}>
      <Login searchParams={searchParams} />
    </Suspense>
  );
}

async function Login({ searchParams }: { searchParams: Search }) {
  const viewer = await getViewer();
  if (viewer) redirect(viewer.role === "admin" ? "/admin" : "/portal");

  const { admin, error } = await searchParams;
  const demo = isDemoMode();
  const seed = demo ? await demoData() : null;
  const demoUsers = seed ? seed.clientUsers.map((u) => ({ ...u, business: seed.clients.find((c) => c.id === u.client_id)!.name })) : [];

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex h-[76px] w-full max-w-7xl items-center px-5 md:px-8">
        <Link href="/" aria-label="MPL Digital Services home">
          <Logo className="text-[15px] sm:text-[17px]" />
        </Link>
      </header>

      <main id="main" className="mx-auto w-full max-w-xl flex-1 px-5 pb-20 pt-10 md:pt-20">
        <h1 className="anim-rise text-[clamp(2.4rem,7vw,4rem)] text-balance">
          {admin ? (
            "Work mode"
          ) : (
            <>
              Your <span className="serif">results</span>, in one place
            </>
          )}
        </h1>
        <p className="anim-rise mt-5 text-lg leading-relaxed text-ink-2" style={{ animationDelay: "0.08s" }}>
          {admin
            ? "Admin sign-in. You'll confirm with your authenticator app next."
            : "See your calls, reviews and what I've been working on. Enter your email and I'll send you a link to sign in. No password needed."}
        </p>
        {error === "link" && (
          <p role="alert" className="mt-6 text-[15px] text-bad">
            That sign-in link expired or was already used. Send yourself a new one.
          </p>
        )}

        <div className="anim-rise mt-10" style={{ animationDelay: "0.16s" }}>
          {admin ? <AdminForm /> : <MagicLinkForm />}
        </div>

        <p className="mt-8 text-[15px] text-ink-3">
          {admin ? (
            <Link href="/login" className="text-ink-2 underline underline-offset-4 hover:text-ink">
              Client sign-in
            </Link>
          ) : (
            <>
              Trouble signing in? Call or text Mike at{" "}
              <a href="tel:+17325338578" className="text-ink-2 underline underline-offset-4 hover:text-ink">
                (732) 533-8578
              </a>
              .
            </>
          )}
        </p>

        {demo && (
          <section aria-labelledby="demo-h" className="mt-16 border-t border-ink/15 pt-8">
            <h2 id="demo-h" className="text-xl">
              Demo accounts
            </h2>
            <p className="mt-2 text-[15px] text-ink-3">
              No Supabase keys are set, so the app is running on fake seed data. Pick who to sign in as.
            </p>
            <ul className="mt-5 border-t border-ink/15">
              {[
                ...demoUsers.map((u) => ({ who: u.user_id, label: u.full_name, note: u.business })),
                { who: "admin", label: "Mike Lopez", note: "Admin console" },
              ].map((u) => (
                <li key={u.who} className="flex items-center justify-between gap-4 border-b border-ink/15 py-4">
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
        )}
      </main>

      {!admin && (
        <footer className="mx-auto w-full max-w-7xl px-5 pb-8 text-[13px] text-ink-3 md:px-8">
          <Link href="/login?admin=1" className="hover:text-ink">
            Admin
          </Link>
        </footer>
      )}
    </div>
  );
}
