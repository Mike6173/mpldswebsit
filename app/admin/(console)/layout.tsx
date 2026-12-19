import { Suspense } from "react";
import Link from "next/link";
import { CommandPalette } from "@/components/app/admin/command-palette";
import { MainAction, SearchButton, ShellAccount, SideNav, TabBar, type ShellItem } from "@/components/app/shell";
import { Logo } from "@/components/logo";
import { signOut } from "@/app/actions/auth";
import { requireAdmin } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";
import { listTickets } from "@/lib/app/data/tickets";
import { isWaiting, listAccounts } from "@/lib/app/data/clients";

// Foyer-style shell: light flat sidebar on desktop, bottom tab bar on phones.
// The shell is static and prerendered. Anything that needs the signed-in user
// streams in inside <Suspense>. Every page also calls requireAdmin itself.

function items(openTickets = 0, waiting = 0): ShellItem[] {
  return [
    { href: "/admin", label: "Dashboard", short: "Home", icon: "dashboard", exact: true },
    { href: "/admin/accounts", label: "All clients", short: "Clients", icon: "clients", count: waiting },
    { href: "/admin/clients", label: "Websites", short: "Sites", icon: "globe", also: ["/admin/reports"], except: ["/admin/clients/new"] },
    { href: "/admin/tickets", label: "Requests", icon: "requests", count: openTickets },
    { href: "/admin/settings", label: "Settings", icon: "settings" },
  ];
}
const NEW_CLIENT: ShellItem = { href: "/admin/clients/new", label: "New client", short: "New", icon: "plus" };

const signOutButton = (
  <form action={signOut}>
    <button type="submit" className="text-[13px] text-ink-3 underline decoration-line underline-offset-4 hover:text-ink">
      Sign out
    </button>
  </form>
);

/** The menu with its counts: open requests, and sign-ups waiting on Mike */
async function countedItems() {
  const viewer = await requireAdmin();
  const [tickets, accounts] = await Promise.all([listTickets(viewer), listAccounts(viewer)]);
  return items(tickets.filter((t) => t.status === "open").length, accounts.filter(isWaiting).length);
}

async function Nav() {
  return (
    <SideNav label="Admin" items={await countedItems()}>
      <SearchButton />
    </SideNav>
  );
}

async function Tabs() {
  return <TabBar label="Admin" items={await countedItems()} primary={NEW_CLIENT} />;
}

async function Account() {
  const viewer = await requireAdmin();
  return <ShellAccount name={viewer.name} detail={viewer.email} note={viewer.demo ? "demo" : undefined} signOut={signOutButton} />;
}

async function Palette() {
  const clients = await listClients(await requireAdmin());
  return <CommandPalette clients={clients.map((c) => ({ slug: c.slug, name: c.name }))} />;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="work-mode crm min-h-dvh lg:flex">
      <aside className="sticky top-0 hidden h-dvh w-[256px] shrink-0 flex-col border-r border-line bg-surface px-4 pt-6 pb-5 lg:flex">
        <Link href="/admin" aria-label="Admin home" className="px-2">
          <Logo className="text-[12px]" />
        </Link>
        <p className="mt-2.5 px-2 text-[12.5px] leading-snug text-ink-3">Client console</p>
        <div className="mt-6">
          <MainAction href={NEW_CLIENT.href} label={NEW_CLIENT.label} icon="plus" />
        </div>
        <div className="mt-6 flex-1 overflow-y-auto">
          <Suspense
            fallback={
              <SideNav label="Admin" items={items()}>
                <SearchButton />
              </SideNav>
            }
          >
            <Nav />
          </Suspense>
        </div>
        <Suspense fallback={<div className="h-20 border-t border-line" />}>
          <Account />
        </Suspense>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Phones: logo, search and sign out sit above the page, not in a sticky bar */}
        <div className="flex items-center justify-between gap-3 px-4 pt-4 md:px-6 lg:hidden">
          <Link href="/admin" aria-label="Admin home">
            <Logo className="text-[10px]" />
          </Link>
          <div className="flex items-center gap-3">
            <SearchButton variant="icon" />
            {signOutButton}
          </div>
        </div>
        <main id="main" className="min-w-0 flex-1 px-4 py-5 pb-[calc(6rem+env(safe-area-inset-bottom))] md:px-6 md:py-6 lg:px-8 lg:py-7 lg:pb-10">
          {children}
        </main>
      </div>
      <Suspense fallback={<TabBar label="Admin" items={items()} primary={NEW_CLIENT} />}>
        <Tabs />
      </Suspense>
      <Suspense fallback={null}>
        <Palette />
      </Suspense>
    </div>
  );
}
