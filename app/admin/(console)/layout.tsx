import { Suspense } from "react";
import { LogOut, Plus } from "lucide-react";
import Link from "next/link";
import { CommandPalette } from "@/components/app/admin/command-palette";
import { GlassIconLink, GlassMobileBar, GlassNav, GlassUser, SearchIconButton, type GlassGroup } from "@/components/app/glass";
import { Logo } from "@/components/logo";
import { signOut } from "@/app/actions/auth";
import { requireAdmin } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";
import { listTickets } from "@/lib/app/data/tickets";
import { isWaiting, listAccounts } from "@/lib/app/data/clients";

// Glass shell: navy sky, frosted side panel, light content sheet.
// The shell is static and prerendered. Anything that needs the signed-in user
// streams in inside <Suspense>. Every page also calls requireAdmin itself.

function groups(openTickets: number, waiting: number): GlassGroup[] {
  return [
    {
      items: [
        { href: "/admin", label: "Dashboard", icon: "dashboard", exact: true },
        { href: "/admin/accounts", label: "All clients", icon: "clients", count: waiting },
        { href: "/admin/clients", label: "Websites", icon: "globe" },
        { href: "/admin/tickets", label: "Requests", icon: "requests", count: openTickets },
      ],
    },
    { label: "Setup", items: [{ href: "/admin/settings", label: "Settings", icon: "settings" }] },
  ];
}

async function User() {
  const viewer = await requireAdmin();
  return (
    <GlassUser
      name={viewer.name}
      email={viewer.email}
      note={viewer.demo ? "demo" : undefined}
      signOut={
        <form action={signOut}>
          <button type="submit" aria-label="Sign out" title="Sign out" className="grid h-8 w-8 place-items-center rounded-full text-white/60 hover:bg-white/10 hover:text-white">
            <LogOut aria-hidden className="h-4 w-4" />
          </button>
        </form>
      }
    />
  );
}

async function navGroups() {
  const viewer = await requireAdmin();
  const [tickets, accounts] = await Promise.all([listTickets(viewer), listAccounts(viewer)]);
  return groups(tickets.filter((t) => t.status === "open").length, accounts.filter(isWaiting).length);
}

async function SideNav() {
  return <GlassNav label="Admin" groups={await navGroups()} />;
}

async function MobileBar() {
  return (
    <GlassMobileBar
      home="/admin"
      groups={await navGroups()}
      actions={<SearchIconButton />}
      drawerExtra={
        <Link href="/admin/clients/new" className="flex items-center justify-center gap-2 rounded-2xl bg-st-new px-3 py-3 text-[15px] font-medium text-white">
          <Plus aria-hidden className="h-4 w-4" /> New client
        </Link>
      }
      footer={<User />}
    />
  );
}

async function Palette() {
  const clients = await listClients(await requireAdmin());
  return <CommandPalette clients={clients.map((c) => ({ slug: c.slug, name: c.name }))} />;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="work-mode glass-app min-h-dvh lg:flex lg:p-3">
      <aside className="glass-panel sticky top-3 hidden h-[calc(100dvh-24px)] w-[244px] shrink-0 flex-col self-start rounded-l-[28px] border-r-0 py-4 pl-3 lg:flex">
        <div className="flex items-center gap-2 pr-3 pl-2">
          <Link href="/admin" aria-label="Admin home" className="mr-auto">
            <Logo tone="white" className="text-[11px]" />
          </Link>
          <SearchIconButton />
          <GlassIconLink href="/admin/clients/new" label="New client" primary>
            <Plus aria-hidden className="h-4 w-4" />
          </GlassIconLink>
        </div>
        <div className="mt-4 flex-1 overflow-y-auto py-5">
          <Suspense fallback={null}>
            <SideNav />
          </Suspense>
        </div>
        <div className="pr-3">
          <Suspense fallback={<div className="h-14" />}>
            <User />
          </Suspense>
        </div>
      </aside>
      <Suspense fallback={<div className="glass-dock sticky top-0 z-40 h-14 lg:hidden" />}>
        <MobileBar />
      </Suspense>
      <div className="crm glass-sheet mt-2 flex min-h-[calc(100dvh-64px)] min-w-0 flex-1 flex-col rounded-t-[24px] lg:-ml-px lg:mt-0 lg:min-h-[calc(100dvh-24px)] lg:rounded-[28px]">
        <main id="main" className="min-w-0 flex-1 px-4 py-5 md:px-6 md:py-6 lg:px-8 lg:py-7">
          {children}
        </main>
      </div>
      <Suspense fallback={null}>
        <Palette />
      </Suspense>
    </div>
  );
}
