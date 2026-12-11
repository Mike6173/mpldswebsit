import Link from "next/link";
import { AuthShell } from "@/components/app/auth/shell";
import { SetPasswordForm } from "@/components/app/auth/forms";

export const metadata = { title: "Set your password", robots: { index: false, follow: false } };

export default async function SetPasswordPage({ searchParams }: { searchParams: Promise<{ token_hash?: string; kind?: string }> }) {
  const { token_hash, kind } = await searchParams;
  const welcome = kind === "welcome";
  const create = kind === "create";
  return (
    <AuthShell title={create ? "Create your password" : welcome ? "Set your password" : "Choose a new password"}>
      {token_hash ? (
        <>
          {welcome && <p className="mb-8 text-[17px] leading-relaxed text-ink-2">Pick a password and you&apos;re in. You&apos;ll use it with your email from now on.</p>}
          <SetPasswordForm tokenHash={token_hash} kind={kind} label={create ? "Create password" : welcome ? "Save and sign in" : "Save new password"} />
        </>
      ) : (
        <p className="text-[17px] text-ink-2">
          This link is missing a piece.{" "}
          <Link href="/login?forgot=1" className="underline underline-offset-4">
            Get a new one
          </Link>
          .
        </p>
      )}
    </AuthShell>
  );
}
