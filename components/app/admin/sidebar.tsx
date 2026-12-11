"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { ADMIN_NAV } from "@/lib/app/nav";
import { cn } from "@/lib/utils";

function NavList({
  counts,
  onNavigate,
}: {
  counts: Record<string, number>;
  onNavigate?: () => void;
}) {
  const path = usePathname();
  const active = (slug: string) =>
    slug === "" ? path === "/admin" : path.startsWith(`/admin/${slug}`);
  return (
    <ul className="grid gap-0.5">
      {ADMIN_NAV.map((n) => (
        <li key={n.slug}>
          <Link
            href={`/admin/${n.slug}`}
            onClick={onNavigate}
            aria-current={active(n.slug) ? "page" : undefined}
            className={cn(
              "flex items-center justify-between rounded-md px-3 py-2 text-[14px] transition-colors",
              active(n.slug)
                ? "bg-crm-nav-2 font-medium text-white"
                : "text-white/70 hover:bg-crm-nav-2/60 hover:text-white",
            )}
          >
            {n.label}
            {counts[n.slug] ? (
              <span className="tnum rounded bg-st-stuck px-1.5 text-[11px] font-semibold text-white">
                {counts[n.slug]}
              </span>
            ) : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Dark side nav, like a CRM. On phones it becomes a Menu drawer. */
export function AdminSidebar({
  counts,
  footer,
}: {
  counts: Record<string, number>;
  footer: React.ReactNode;
}) {
  const path = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;

  return (
    <>
      <aside className="sticky top-0 hidden h-dvh w-[216px] shrink-0 flex-col bg-crm-nav px-3 py-4 lg:flex">
        <Link href="/admin" className="px-3 py-1" aria-label="Admin home">
          <Logo tone="white" className="text-[12px]" />
        </Link>
        <nav aria-label="Admin" className="mt-6 flex-1 overflow-y-auto">
          <NavList counts={counts} />
        </nav>
        <div className="border-t border-white/10 px-3 pt-3">{footer}</div>
      </aside>

      <div className="sticky top-0 z-40 flex h-14 items-center justify-between bg-crm-nav px-4 lg:hidden">
        <Link href="/admin" aria-label="Admin home">
          <Logo tone="white" className="text-[11px]" />
        </Link>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setOpenOn(null);
              window.dispatchEvent(new Event("open-command-palette"));
            }}
            className="rounded-md border border-white/20 px-3 py-1.5 text-[14px] text-white"
          >
            Search
          </button>
          <button
            type="button"
            onClick={() => setOpenOn(open ? null : path)}
            aria-expanded={open}
            aria-controls="admin-drawer"
            className="rounded-md border border-white/20 px-3 py-1.5 text-[14px] text-white"
          >
            {open ? "Close" : "Menu"}
          </button>
        </div>
      </div>
      {open && (
        <div
          id="admin-drawer"
          className="fixed inset-x-0 bottom-0 top-14 z-40 overflow-y-auto bg-crm-nav px-3 py-4 lg:hidden"
        >
          <nav aria-label="Admin">
            <NavList counts={counts} onNavigate={() => setOpenOn(null)} />
          </nav>
          <Link
            href="/admin/clients/new"
            onClick={() => setOpenOn(null)}
            className="mx-3 mt-4 block rounded-md bg-st-new px-3 py-2 text-center text-[14px] font-medium text-white"
          >
            New client
          </Link>
          <div className="mt-6 border-t border-white/10 px-3 pt-4">
            {footer}
          </div>
        </div>
      )}
    </>
  );
}
