import Link from "next/link";
import { Logo } from "@/components/logo";

/** Plain frame for sign-in screens: logo, a short heading, the form, a phone line. */
export function AuthShell({ title, children, footer }: { title: string; children: React.ReactNode; footer?: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex h-[76px] w-full max-w-7xl items-center px-5 md:px-8">
        <Link href="/" aria-label="MPL Digital Services home">
          <Logo className="text-[15px] sm:text-[17px]" />
        </Link>
      </header>
      <main id="main" className="mx-auto w-full max-w-md flex-1 px-5 pb-20 pt-10 md:pt-24">
        <h1 className="text-[clamp(2rem,6vw,2.75rem)]">{title}</h1>
        <div className="mt-8">{children}</div>
        <div className="mt-8 text-[15px] text-ink-3">
          {footer ?? (
            <>
              Need help? Call or text Mike at{" "}
              <a href="tel:+17325338578" className="text-ink-2 underline underline-offset-4 hover:text-ink">
                (732) 533-8578
              </a>
              .
            </>
          )}
        </div>
      </main>
    </div>
  );
}
