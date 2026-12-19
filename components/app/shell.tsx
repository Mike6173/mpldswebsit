"use client";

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
  Plus,
  Search,
  Settings,
  Star,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

// Shell shared by the admin and the client portal, in the style of Foyer:
// a light flat sidebar on desktop (logo, one main action, a flat list, the account
// at the bottom) and a bottom tab bar on phones with the main action raised in the middle.
// One list of items drives both. Icons are picked by name so server layouts can describe the nav.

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
  plus: Plus,
} satisfies Record<string, LucideIcon>;

export type ShellIcon = keyof typeof ICONS;

export type ShellItem = {
  href: string;
  label: string;
  /** Shorter label for the phone tab bar */
  short?: string;
  icon: ShellIcon;
  count?: number;
  /** Only this exact path counts as active (for home pages) */
  exact?: boolean;
  /** Other path prefixes that count as this item */
  also?: string[];
  /** Path prefixes that belong to another item */
  except?: string[];
};

function isActive(path: string, i: ShellItem) {
  if (i.except?.some((p) => path === p || path.startsWith(`${p}/`))) return false;
  if (i.exact) return path === i.href;
  return path === i.href || path.startsWith(`${i.href}/`) || !!i.also?.some((p) => path === p || path.startsWith(`${p}/`));
}

const rowClass = (on: boolean) =>
  cn(
    "flex min-h-10 items-center gap-3 rounded-lg px-3 text-[15px] font-medium transition-colors",
    on ? "bg-ink text-white" : "text-ink hover:bg-ink/[0.06]",
  );

/** Desktop side list: flat, no group headings. The current page is a solid ink row. */
export function SideNav({ items, label, children }: { items: ShellItem[]; label: string; children?: React.ReactNode }) {
  const path = usePathname();
  return (
    <nav aria-label={label} className="flex flex-col gap-0.5">
      {items.map((i) => {
        const on = isActive(path, i);
        const Icon = ICONS[i.icon];
        return (
          <Link key={i.href} href={i.href} aria-current={on ? "page" : undefined} className={rowClass(on)}>
            <Icon aria-hidden className={cn("h-[18px] w-[18px] shrink-0", on ? "text-brand-sky" : "text-ink-3")} />
            <span className="flex-1 truncate">{i.label}</span>
            {i.count ? <span className={cn("tnum text-[13px]", on ? "text-white/70" : "text-ink-3")}>{i.count}</span> : null}
          </Link>
        );
      })}
      {children}
    </nav>
  );
}

/** Opens the Cmd K palette. A row in the side list, or a round button on phones. */
export function SearchButton({ variant = "row" }: { variant?: "row" | "icon" }) {
  const open = () => window.dispatchEvent(new Event("open-command-palette"));
  if (variant === "icon") {
    return (
      <button type="button" onClick={open} aria-label="Search" title="Search" className="grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-ink">
        <Search aria-hidden className="h-4 w-4" />
      </button>
    );
  }
  return (
    <button type="button" onClick={open} className={cn(rowClass(false), "w-full text-left")}>
      <Search aria-hidden className="h-[18px] w-[18px] shrink-0 text-ink-3" />
      <span className="flex-1">Search</span>
      <kbd className="font-mono text-[12px] text-ink-3">⌘K</kbd>
    </button>
  );
}

/** The one main action under the logo */
export function MainAction({ href, label, icon }: { href: string; label: string; icon: ShellIcon }) {
  const Icon = ICONS[icon];
  return (
    <Link href={href} className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-accent text-[15px] font-semibold text-white transition-colors hover:bg-navy">
      <Icon aria-hidden className="h-[18px] w-[18px]" /> {label}
    </Link>
  );
}

/** Account at the bottom of the sidebar: plain text, a line above */
export function ShellAccount({ name, detail, note, signOut }: { name: string; detail: string; note?: string; signOut: React.ReactNode }) {
  return (
    <div className="border-t border-line px-2 pt-4">
      <p className="truncate text-[14px] font-medium text-ink">
        {name}
        {note && <span className="font-normal text-ink-3"> · {note}</span>}
      </p>
      <p className="truncate text-[12.5px] text-ink-3">{detail}</p>
      <div className="mt-2">{signOut}</div>
    </div>
  );
}

/** Phone and tablet bottom tab bar. `primary` is drawn as a raised round button in the middle. */
export function TabBar({ items, primary, label }: { items: ShellItem[]; primary: ShellItem; label: string }) {
  const path = usePathname();
  const mid = Math.ceil(items.length / 2);
  const all = [...items.slice(0, mid), primary, ...items.slice(mid)];
  return (
    <nav aria-label={label} className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto flex h-14 max-w-[560px] items-end justify-around px-1">
        {all.map((i) => {
          const on = isActive(path, i);
          const Icon = ICONS[i.icon];
          const isPrimary = i === primary;
          return (
            <li key={i.href} className="min-w-0 flex-1">
              <Link
                href={i.href}
                aria-current={on ? "page" : undefined}
                className={cn("flex h-14 flex-col items-center justify-end gap-0.5 pb-1.5 text-[11px] font-medium", on ? "text-ink" : "text-ink-3")}
              >
                {isPrimary ? (
                  <span className={cn("-mt-5 grid h-12 w-12 place-items-center rounded-full border-4 border-surface shadow-sm", on ? "bg-ink text-white" : "bg-accent text-white")}>
                    <Icon aria-hidden className="h-5 w-5" />
                  </span>
                ) : (
                  <span className="relative">
                    <Icon aria-hidden className={cn("h-5 w-5", on && "text-accent")} strokeWidth={on ? 2.2 : 1.8} />
                    {i.count ? <span aria-hidden className="absolute -right-1 -top-0.5 h-2 w-2 rounded-full bg-st-stuck" /> : null}
                  </span>
                )}
                <span className="max-w-full truncate">
                  {i.short ?? i.label}
                  {i.count ? <span className="sr-only">, {i.count} waiting</span> : null}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
