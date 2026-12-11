import { Suspense } from "react";
import Link from "next/link";
import { AdminSidebar } from "@/components/app/admin/sidebar";
import { CommandPalette } from "@/components/app/admin/command-palette";
import { SearchButton } from "@/components/app/admin/search-button";
import { crmButton } from "@/components/app/admin/crm";
import { signOut } from "@/app/actions/auth";
import { requireAdmin } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";
import { listTickets } from "@/lib/app/data/tickets";

// CRM shell: dark side nav, white top bar with search, gray page with white panels.
// The shell is static and prerendered. Anything that needs the signed-in user
// streams in inside <Suspense>. Every page also calls requireAdmin itself.

async function SignedInAs() {
  const viewer = await requireAdmin();
  return (
    <div className="flex items-center justify-between text-[13px]">
      <span className="truncate text-white/80">
        {viewer.name}
        {viewer.demo && <span className="text-white/50"> · demo</span>}
      </span>
      <form action={signOut}>
        <button type="submit" className="text-white/60 hover:text-white">
          Sign out
        </button>
      </form>
    </div>
  );
}

async function Sidebar() {
  const tickets = await listTickets(await requireAdmin());
  return (
    <AdminSidebar
      counts={{ tickets: tickets.filter((t) => t.status === "open").length }}
      footer={
        <Suspense fallback={<div className="h-5" />}>
          <SignedInAs />
        </Suspense>
      }
    />
  );
}

async function Palette() {
  const clients = await listClients(await requireAdmin());
  return <CommandPalette clients={clients.map((c) => ({ slug: c.slug, name: c.name }))} />;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="work-mode crm flex min-h-dvh flex-col lg:flex-row">
      {/* usePathname needs the request URL, so the sidebar streams in too */}
      <Suspense fallback={<div className="hidden w-[216px] shrink-0 bg-crm-nav lg:block" />}>
        <Sidebar />
      </Suspense>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="sticky top-0 z-30 hidden h-14 items-center justify-between gap-4 border-b border-crm-line bg-surface px-6 lg:flex">
          <SearchButton />
          <Link href="/admin/clients/new" className={crmButton.primary}>
            New client
          </Link>
        </div>
        <main id="main" className="min-w-0 flex-1 px-4 py-5 md:px-6 md:py-6">
          {children}
        </main>
      </div>
      <Suspense fallback={null}>
        <Palette />
      </Suspense>
    </div>
  );
}
