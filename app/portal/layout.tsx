import { Suspense } from "react";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { PortalBottomBar, PortalTabs } from "@/components/app/portal/nav";
import { signOut } from "@/app/actions/auth";
import { requireClient } from "@/lib/app/auth";
import { getPortalClient, listClients } from "@/lib/app/data";
import { ProfileSwitcher } from "@/components/app/portal/profile-switcher";

export const metadata = { title: { default: "Client portal", template: "%s | MPLDS" }, robots: { index: false, follow: false } };

// Static shell, prerendered. The client name streams in. Pages call requireClient themselves.
async function PreparedFor() {
  const viewer = await requireClient();
  const [client, all] = await Promise.all([getPortalClient(viewer), listClients(viewer)]);
  if (!client) return null;
  return (
    <>
      {all.length > 1 ? (
        <ProfileSwitcher current={client.id} options={all.map((c) => ({ id: c.id, name: c.name }))} />
      ) : (
        <p className="hidden text-right text-[13px] leading-tight text-ink-3 lg:block">
          Prepared for
          <span className="block font-medium text-ink-2">{client.name}</span>
        </p>
      )}
      {client.logo_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={client.logo_url} alt={`${client.name} logo`} className="h-8 w-auto" />
      )}
    </>
  );
}

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col pb-16 md:pb-0">
      <header className="sticky top-0 z-40 bg-paper/90 shadow-[var(--shadow-hairline)] backdrop-blur-xl">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-5 md:h-[76px] md:px-8">
          <Link href="/portal" aria-label="Overview">
            <Logo className="text-[14px] sm:text-[16px]" />
          </Link>
          <Suspense fallback={<div className="hidden md:block" />}>
            <PortalTabs />
          </Suspense>
          <div className="flex items-center gap-3">
            <Suspense fallback={null}>
              <PreparedFor />
            </Suspense>
            <form action={signOut}>
              <button
                type="submit"
                className="rounded-full px-3 py-2 text-[14px] text-ink-3 transition-colors hover:bg-black/5 hover:text-ink"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 md:px-8 md:py-16">
        {children}
      </main>
      <footer className="mx-auto hidden w-full max-w-6xl px-5 pb-10 text-[13px] text-ink-3 md:block md:px-8">
        MPL Digital Services · Marlboro, NJ ·{" "}
        <a href="tel:+17325338578" className="hover:text-ink">
          (732) 533-8578
        </a>
      </footer>
      <Suspense fallback={null}>
        <PortalBottomBar />
      </Suspense>
    </div>
  );
}
