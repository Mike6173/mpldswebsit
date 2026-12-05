"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { ADMIN_NAV } from "@/lib/app/nav";
import { cn } from "@/lib/utils";

type ClientLink = { slug: string; name: string };

const item = (on: boolean) =>
  cn("flex items-center justify-between rounded-lg px-3 py-[7px] text-[14px] transition-colors", on ? "bg-ink text-white" : "text-ink-2 hover:bg-black/5 hover:text-ink");

function NavList({ clients, onNavigate }: { clients: ClientLink[]; onNavigate?: () => void }) {
  const path = usePathname();
  const active = (slug: string) => (slug === "" ? path === "/admin" : path.startsWith(`/admin/${slug}`));
  return (
    <>
    <ul className="grid gap-0.5">
      {ADMIN_NAV.map((n) => (
        <li key={n.slug}>
          <Link
            href={`/admin/${n.slug}`}
            onClick={onNavigate}
            aria-current={active(n.slug) ? "page" : undefined}
            className={item(active(n.slug))}
          >
            {n.label}
            <kbd className={cn("font-mono text-[11px]", active(n.slug) ? "text-white/60" : "text-ink-3/70")}>g {n.key}</kbd>
          </Link>
        </li>
      ))}
    </ul>
    <p className="mt-6 px-3 pb-1 text-[12px] text-ink-3">Clients</p>
    <ul className="grid gap-0.5">
      {clients.map((c) => {
        const on = path === `/admin/clients/${c.slug}`;
        return (
          <li key={c.slug}>
            <Link href={`/admin/clients/${c.slug}`} onClick={onNavigate} aria-current={on ? "page" : undefined} className={cn(item(on), "block truncate")}>
              {c.name}
            </Link>
          </li>
        );
      })}
      <li>
        <Link href="/admin/clients/new" onClick={onNavigate} className={cn(item(path === "/admin/clients/new"), "text-ink-3")}>
          Add a client
        </Link>
      </li>
    </ul>
    </>
  );
}

export function AdminSidebar({ clients, footer }: { clients: ClientLink[]; footer: React.ReactNode }) {
  // The drawer remembers which page it was opened on, so it closes itself on navigation
  const path = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  const setOpen = (v: boolean | ((o: boolean) => boolean)) => setOpenOn((typeof v === "function" ? v(open) : v) ? path : null);

  return (
    <>
      {/* Desktop */}
      <aside className="sticky top-0 hidden h-dvh w-[232px] shrink-0 flex-col border-r border-line px-3 py-5 lg:flex">
        <Link href="/admin" className="px-3" aria-label="Admin home">
          <Logo className="text-[13px]" />
        </Link>
        <nav aria-label="Admin" className="mt-8 flex-1 overflow-y-auto">
          <NavList clients={clients} />
        </nav>
        <div className="border-t border-line px-3 pt-4">{footer}</div>
      </aside>

      {/* Phone and tablet */}
      <div className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line bg-paper px-4 lg:hidden">
        <Link href="/admin" aria-label="Admin home">
          <Logo className="text-[12px]" />
        </Link>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls="admin-drawer"
          className="rounded-full border border-ink/15 px-4 py-1.5 text-[14px]"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
      {open && (
        <div id="admin-drawer" className="fixed inset-x-0 bottom-0 top-14 z-40 overflow-y-auto bg-paper px-3 py-4 lg:hidden">
          <nav aria-label="Admin">
            <NavList clients={clients} onNavigate={() => setOpen(false)} />
          </nav>
          <div className="mt-6 border-t border-line px-3 pt-4">{footer}</div>
        </div>
      )}
    </>
  );
}
