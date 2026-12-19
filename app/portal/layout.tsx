import { Suspense } from "react";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { GlassBottomBar, GlassMobileBar, GlassNav, GlassUser, type GlassGroup, type GlassItem } from "@/components/app/glass";
import { Logo } from "@/components/logo";
import { signOut } from "@/app/actions/auth";
import { requireClient } from "@/lib/app/auth";
import { getPortalClient, listClients } from "@/lib/app/data";
import { ProfileSwitcher } from "@/components/app/portal/profile-switcher";

export const metadata = { title: { default: "Client portal", template: "%s | MPLDS" }, robots: { index: false, follow: false } };

// Glass shell, same family as the admin: navy sky, frosted side panel, light sheet.
// Static and prerendered. The client name streams in. Pages call requireClient themselves.

const MAIN: GlassItem[] = [
  { href: "/portal", label: "Overview", icon: "home", exact: true },
  { href: "/portal/leads", label: "Leads", icon: "leads" },
  { href: "/portal/reviews", label: "Reviews", icon: "reviews" },
  { href: "/portal/work", label: "Work", icon: "work", also: ["/portal/reports"] },
  { href: "/portal/requests", label: "Requests", icon: "chat" },
];
const FORMS: GlassItem = { href: "/portal/forms", label: "Website forms", icon: "forms" };
const GROUPS: GlassGroup[] = [
  { items: [...MAIN.slice(0, 2), FORMS, MAIN[2]] },
  { label: "With Mike", items: MAIN.slice(3) },
  { label: "Your account", items: [{ href: "/portal/domains", label: "Your websites", icon: "globe" }] },
];

const signOutButton = (
  <form action={signOut}>
    <button type="submit" aria-label="Sign out" title="Sign out" className="grid h-8 w-8 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white">
      <LogOut aria-hidden className="h-4 w-4" />
    </button>
  </form>
);

async function Switcher({ full }: { full?: boolean }) {
  const viewer = await requireClient();
  const [client, all] = await Promise.all([getPortalClient(viewer), listClients(viewer)]);
  return <ProfileSwitcher full={full} current={client?.id ?? null} options={all.map((c) => ({ id: c.id, name: c.name }))} />;
}

async function User() {
  const viewer = await requireClient();
  return <GlassUser name={viewer.name || viewer.email} email={viewer.email} signOut={signOutButton} />;
}

export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="glass-app glass-portal min-h-dvh lg:flex lg:p-3">
      <aside className="glass-panel sticky top-3 hidden h-[calc(100dvh-24px)] w-[256px] shrink-0 flex-col self-start rounded-l-[28px] border-r-0 py-4 pl-3 lg:flex">
        <div className="pr-3 pl-2">
          <Link href="/portal" aria-label="Overview">
            <Logo tone="white" className="text-[11px]" />
          </Link>
          <div className="mt-5">
            <Suspense fallback={<div className="h-10" />}>
              <Switcher full />
            </Suspense>
          </div>
        </div>
        <div className="mt-2 flex-1 overflow-y-auto py-5">
          <Suspense fallback={null}>
            <GlassNav label="Portal" groups={GROUPS} />
          </Suspense>
        </div>
        <div className="pr-3">
          <Suspense fallback={<div className="h-14" />}>
            <User />
          </Suspense>
        </div>
      </aside>
      <Suspense fallback={<div className="glass-dock sticky top-0 z-40 h-14 lg:hidden" />}>
        <GlassMobileBar
          home="/portal"
          groups={GROUPS}
          hideMenu
          actions={
            <>
              <Suspense fallback={null}>
                <Switcher />
              </Suspense>
              {signOutButton}
            </>
          }
        />
      </Suspense>
      <div className="glass-sheet mt-2 flex min-h-[calc(100dvh-64px)] min-w-0 flex-1 flex-col rounded-t-[24px] pb-24 lg:-ml-px lg:mt-0 lg:min-h-[calc(100dvh-24px)] lg:rounded-[28px] lg:pb-0">
        <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-5 py-8 md:px-8 md:py-12">
          {children}
        </main>
        <footer className="mx-auto hidden w-full max-w-5xl px-5 pb-8 text-[13px] text-ink-3 md:px-8 lg:block">
          MPL Digital Services · Marlboro, NJ ·{" "}
          <a href="tel:+17325338578" className="hover:text-ink">
            (732) 533-8578
          </a>
        </footer>
      </div>
      <Suspense fallback={null}>
        <GlassBottomBar items={MAIN} />
      </Suspense>
    </div>
  );
}
