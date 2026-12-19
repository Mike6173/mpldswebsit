"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  Globe,
  House,
  Inbox,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Phone,
  Search,
  Settings,
  Star,
  Users,
  X,
  Menu as MenuIcon,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";

// Shared pieces of the glass shell used by the admin and the client portal.
// Icons are picked by name so server layouts can describe the nav.

const ICONS = {
  dashboard: LayoutDashboard,
  clients: Users,
  requests: Inbox,
  settings: Settings,
  home: House,
  leads: Phone,
  reviews: Star,
  work: ClipboardList,
  chat: MessageSquare,
  globe: Globe,
  forms: Mail,
} satisfies Record<string, LucideIcon>;

export type GlassItem = {
  href: string;
  label: string;
  icon: keyof typeof ICONS;
  count?: number;
  /** Only this exact path counts as active (for home pages) */
  exact?: boolean;
  /** Other path prefixes that count as this item */
  also?: string[];
};
export type GlassGroup = { label?: string; items: GlassItem[] };

function isActive(path: string, i: GlassItem) {
  if (i.exact) return path === i.href;
  return path === i.href || path.startsWith(`${i.href}/`) || !!i.also?.some((p) => path.startsWith(p));
}

/** Side nav list. The active item is a tab in the sheet color that reaches the panel's right edge. */
export function GlassNav({ groups, label, onNavigate }: { groups: GlassGroup[]; label: string; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <nav aria-label={label} className="grid gap-5">
      {groups.map((g, gi) => (
        <div key={gi}>
          {g.label && <p className="mb-1.5 px-4 text-[12px] font-medium text-white/45">{g.label}</p>}
          <ul className="grid gap-1">
            {g.items.map((i) => {
              const on = isActive(path, i);
              const Icon = ICONS[i.icon];
              return (
                <li key={i.href}>
                  <Link
                    href={i.href}
                    onClick={onNavigate}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-l-2xl py-2.5 pl-4 pr-5 text-[15px] transition-colors",
                      on ? "glass-tab font-semibold text-ink" : "text-white/80 hover:bg-white/8 hover:text-white",
                    )}
                  >
                    <Icon aria-hidden className="h-[18px] w-[18px] shrink-0" strokeWidth={on ? 2.2 : 1.8} />
                    <span className="flex-1 truncate">{i.label}</span>
                    {i.count ? <span className={cn("tnum text-[13px]", on ? "text-ink-3" : "text-white/60")}>{i.count}</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Same nav, drawn as rounded rows for the phone drawer (no sheet to join there) */
function DrawerNav({ groups, onNavigate }: { groups: GlassGroup[]; onNavigate: () => void }) {
  const path = usePathname();
  return (
    <nav aria-label="Menu" className="grid gap-5">
      {groups.map((g, gi) => (
        <div key={gi}>
          {g.label && <p className="mb-1.5 px-3 text-[12px] font-medium text-white/45">{g.label}</p>}
          <ul className="grid gap-1">
            {g.items.map((i) => {
              const on = isActive(path, i);
              const Icon = ICONS[i.icon];
              return (
                <li key={i.href}>
                  <Link
                    href={i.href}
                    onClick={onNavigate}
                    aria-current={on ? "page" : undefined}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl px-3 py-3 text-[16px]",
                      on ? "bg-white font-semibold text-ink" : "text-white/85 hover:bg-white/10",
                    )}
                  >
                    <Icon aria-hidden className="h-5 w-5 shrink-0" />
                    <span className="flex-1">{i.label}</span>
                    {i.count ? <span className={cn("tnum text-[14px]", on ? "text-ink-3" : "text-white/60")}>{i.count}</span> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Round icon buttons beside the logo, like a dock */
export function GlassIconLink({ href, label, children, primary }: { href: string; label: string; children: React.ReactNode; primary?: boolean }) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className={cn(
        "grid h-9 w-9 shrink-0 place-items-center rounded-full transition-colors",
        primary ? "bg-st-new text-white shadow-lg hover:brightness-110" : "border border-white/15 bg-white/8 text-white hover:bg-white/15",
      )}
    >
      {children}
    </Link>
  );
}

export function SearchIconButton() {
  return (
    <button
      type="button"
      aria-label="Search"
      title="Search (Cmd K)"
      onClick={() => window.dispatchEvent(new Event("open-command-palette"))}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 bg-white/8 text-white transition-colors hover:bg-white/15"
    >
      <Search aria-hidden className="h-4 w-4" />
    </button>
  );
}

/** Person card at the bottom of the side panel */
export function GlassUser({ name, email, note, signOut }: { name: string; email: string; note?: string; signOut: React.ReactNode }) {
  const initials =
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("") || "?";
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-white/12 bg-white/6 px-3 py-2.5">
      <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-sky to-st-new text-[13px] font-semibold text-white">
        {initials}
      </span>
      <div className="min-w-0 flex-1 leading-tight">
        <p className="truncate text-[14px] font-medium text-white">
          {name}
          {note && <span className="font-normal text-white/50"> · {note}</span>}
        </p>
        <p className="truncate text-[12px] text-white/55">{email}</p>
      </div>
      {signOut}
    </div>
  );
}

/** Phone top bar plus a full-height glass drawer */
export function GlassMobileBar({
  home,
  groups,
  actions,
  drawerExtra,
  footer,
  hideMenu,
}: {
  home: string;
  groups: GlassGroup[];
  actions?: React.ReactNode;
  drawerExtra?: React.ReactNode;
  footer?: React.ReactNode;
  hideMenu?: boolean;
}) {
  const path = usePathname();
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === path;
  return (
    <>
      <div className="glass-dock sticky top-0 z-40 flex h-14 items-center justify-between gap-2 px-4 lg:hidden">
        <Link href={home} aria-label="Home" className="shrink-0">
          <Logo tone="white" className="text-[11px]" />
        </Link>
        <div className="flex min-w-0 items-center gap-2">
          {actions}
          {!hideMenu && (
            <button
              type="button"
              onClick={() => setOpenOn(open ? null : path)}
              aria-expanded={open}
              aria-controls="glass-drawer"
              aria-label={open ? "Close menu" : "Open menu"}
              className="grid h-9 w-9 place-items-center rounded-full border border-white/15 bg-white/8 text-white"
            >
              {open ? <X aria-hidden className="h-4 w-4" /> : <MenuIcon aria-hidden className="h-4 w-4" />}
            </button>
          )}
        </div>
      </div>
      {open && (
        <div id="glass-drawer" className="glass-app fixed inset-x-0 bottom-0 top-14 z-40 overflow-y-auto p-3 lg:hidden">
          <div className="glass-panel rounded-[24px] p-3">
            <DrawerNav groups={groups} onNavigate={() => setOpenOn(null)} />
            {drawerExtra && <div className="mt-4" onClick={() => setOpenOn(null)}>{drawerExtra}</div>}
            {footer && <div className="mt-5">{footer}</div>}
          </div>
        </div>
      )}
    </>
  );
}

/** Phone: floating glass tab bar at the bottom (portal) */
export function GlassBottomBar({ items }: { items: GlassItem[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Portal" className="fixed inset-x-3 bottom-[calc(10px+env(safe-area-inset-bottom))] z-40 lg:hidden">
      <ul className="glass-dock flex items-center justify-between rounded-full p-1.5">
        {items.map((i) => {
          const on = isActive(path, i);
          const Icon = ICONS[i.icon];
          return (
            <li key={i.href} className="flex-1">
              <Link
                href={i.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex h-12 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] transition-colors",
                  on ? "bg-white font-semibold text-ink" : "text-white/75",
                )}
              >
                <Icon aria-hidden className="h-[18px] w-[18px]" />
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
