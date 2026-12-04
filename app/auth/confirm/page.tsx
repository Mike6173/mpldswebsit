import Link from "next/link";
import { Logo } from "@/components/logo";
import { Button } from "@/components/app/ui/button";
import { confirmSignIn } from "@/app/actions/auth";

export const metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default async function ConfirmPage({ searchParams }: { searchParams: Promise<{ token_hash?: string }> }) {
  const { token_hash } = await searchParams;
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex h-[76px] w-full max-w-7xl items-center px-5 md:px-8">
        <Link href="/" aria-label="MPL Digital Services home">
          <Logo className="text-[15px] sm:text-[17px]" />
        </Link>
      </header>
      <main id="main" className="mx-auto w-full max-w-xl flex-1 px-5 pb-20 pt-10 md:pt-20">
        <h1 className="text-[clamp(2.4rem,7vw,4rem)] text-balance">
          Welcome <span className="serif">back</span>
        </h1>
        {token_hash ? (
          <form action={confirmSignIn} className="mt-8">
            <input type="hidden" name="token_hash" value={token_hash} />
            <p className="text-lg leading-relaxed text-ink-2">Press the button to open your results.</p>
            <Button type="submit" className="mt-6">
              Sign in
            </Button>
          </form>
        ) : (
          <p className="mt-6 text-lg text-ink-2">
            This link is missing a piece. <Link href="/login" className="underline">Send yourself a new one</Link>.
          </p>
        )}
      </main>
    </div>
  );
}
