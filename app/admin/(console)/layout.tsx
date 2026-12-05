import { Suspense } from "react";
import { AdminSidebar } from "@/components/app/admin/sidebar";
import { CommandPalette } from "@/components/app/admin/command-palette";
import { signOut } from "@/app/actions/auth";
import { requireAdmin } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";

// The shell is static and prerendered. Anything that needs the signed-in user
// streams in inside <Suspense>. Every page also calls requireAdmin itself.

async function SignedInAs() {
  const viewer = await requireAdmin();
  return (
    <div className="flex items-center justify-between text-[13px]">
      <span className="text-ink-2">
        {viewer.name}
        {viewer.demo && <span className="text-ink-3"> · demo</span>}
      </span>
      <form action={signOut}>
        <button type="submit" className="text-ink-3 hover:text-ink">
          Sign out
        </button>
      </form>
    </div>
  );
}

async function Sidebar() {
  const clients = await listClients(await requireAdmin());
  return (
    <AdminSidebar
      clients={clients.map((c) => ({ slug: c.slug, name: c.name }))}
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
    <div className="work-mode flex min-h-dvh flex-col lg:flex-row">
      {/* usePathname needs the request URL, so the sidebar streams in too */}
      <Suspense fallback={<div className="hidden w-[232px] shrink-0 border-r border-line lg:block" />}>
        <Sidebar />
      </Suspense>
      <main id="main" className="min-w-0 flex-1 px-4 py-5 md:px-8 md:py-6">
        {children}
      </main>
      <Suspense fallback={null}>
        <Palette />
      </Suspense>
    </div>
  );
}
