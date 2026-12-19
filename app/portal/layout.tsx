import { Suspense } from "react";
import Link from "next/link";
import { MainAction, ShellAccount, SideNav, TabBar, type ShellItem } from "@/components/app/shell";
import { Logo } from "@/components/logo";
import { signOut } from "@/app/actions/auth";
import { requireClient } from "@/lib/app/auth";
import { getPortalClient, listClients } from "@/lib/app/data";
import { ProfileSwitcher } from "@/components/app/portal/profile-switcher";

export const metadata = { title: { default: "Client portal", template: "%s | MPLDS" }, robots: { index: false, follow: false } };

// Foyer-style shell, same as the admin: light flat sidebar on desktop, bottom tab bar on phones.
// Static and prerendered. The client name streams in. Pages call requireClient themselves.

const OVERVIEW: ShellItem = { href: "/portal", label: "Overview", icon: "home", exact: true };
const LEADS: ShellItem = { href: "/portal/leads", label: "Leads", icon: "leads" };
const FORMS: ShellItem = { href: "/portal/forms", label: "Website forms", short: "Forms", icon: "forms" };
const REVIEWS: ShellItem = { href: "/portal/reviews", label: "Reviews", icon: "reviews" };
const WORK: ShellItem = { href: "/portal/work", label: "Work", icon: "work", also: ["/portal/reports"] };
const REQUESTS: ShellItem = { href: "/portal/requests", label: "Requests", icon: "chat" };
const WEBSITES: ShellItem = { href: "/portal/domains", label: "Your websites", icon: "globe" };

const SIDE = [OVERVIEW, LEADS, FORMS, REVIEWS, WORK, REQUESTS, WEBSITES];
// Phones: five tabs with Requests raised in the middle. Your websites is in the switcher.
const TABS = [OVERVIEW, LEADS, FORMS, REVIEWS, WORK];

const signOutButton = (
  <form action={signOut}>
    <button type="submit" className="text-[13px] text-ink-3 underline decoration-line underline-offset-4 hover:text-ink">
      Sign out
    </button>
  </form>
);

async function Switcher({ full }: { full?: boolean }) {
  const viewer = await requireClient();
  const [client, all] = await Promise.all([getPortalClient(viewer), listClients(viewer)]);
  return <ProfileSwitcher full={full} current={client?.id ?? null} options={all.map((c) => ({ id: c.id, name: c.name }))} />;
}

async function Account() {
  const viewer = await requireClient();
  return <ShellAccount name={viewer.name || viewer.email} detail={viewer.email} signOut={signOutButton} />;
}

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-paper lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-[264px] shrink-0 flex-col border-r border-line bg-surface px-4 pt-6 pb-5 lg:flex">
        <Link href="/portal" aria-label="Overview" className="px-2">
          <Logo className="text-[12px]" />
        </Link>
        <div className="mt-5">
          <Suspense fallback={<div className="h-10" />}>
            <Switcher full />
          </Suspense>
        </div>
        <div className="mt-5">
          <MainAction href="/portal/requests#new-request" label="New request" icon="plus" />
        </div>
        <div className="mt-6 flex-1 overflow-y-auto">
          <SideNav label="Portal" items={SIDE} />
        </div>
        <Suspense fallback={<div className="h-20 border-t border-line" />}>
          <Account />
        </Suspense>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Phones: logo, website switcher and sign out above the page */}
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-5 pt-4 md:px-8 lg:hidden">
          <Link href="/portal" aria-label="Overview" className="shrink-0">
            <Logo className="text-[10px]" />
          </Link>
          <div className="flex min-w-0 items-center gap-3">
            <Suspense fallback={null}>
              <Switcher />
            </Suspense>
            {signOutButton}
          </div>
        </div>
        <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-5 py-8 pb-[calc(7rem+env(safe-area-inset-bottom))] md:px-8 md:py-12 lg:pb-12">
          {children}
        </main>
        <footer className="mx-auto hidden w-full max-w-5xl px-5 pb-8 text-[13px] text-ink-3 md:px-8 lg:block">
          MPL Digital Services · Marlboro, NJ ·{" "}
          <a href="tel:+17325338578" className="hover:text-ink">
            (732) 533-8578
          </a>
        </footer>
      </div>
      <TabBar label="Portal" items={TABS} primary={REQUESTS} />
    </div>
  );
}
