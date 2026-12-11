"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PORTAL_NAV } from "@/lib/app/nav";
import { cn } from "@/lib/utils";

// Monthly reports open from the Work page, so they count as Work
const isActive = (path: string, href: string) =>
  href === "/portal" ? path === href : path.startsWith(href) || (href === "/portal/work" && path.startsWith("/portal/reports"));

/** Desktop: text tabs under the header. */
export function PortalTabs() {
  const path = usePathname();
  return (
    <nav aria-label="Portal" className="hidden md:block">
      <ul className="flex gap-1">
        {PORTAL_NAV.map((n) => (
          <li key={n.href}>
            <Link
              href={n.href}
              aria-current={isActive(path, n.href) ? "page" : undefined}
              className={cn(
                "rounded-full px-4 py-2 text-[15px] transition-colors hover:bg-black/5",
                isActive(path, n.href) ? "bg-black/5 font-medium text-ink" : "text-ink-2",
              )}
            >
              {n.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Phone: fixed bar at the bottom, thumb reach. */
export function PortalBottomBar() {
  const path = usePathname();
  return (
    <nav
      aria-label="Portal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-ink/10 bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:hidden"
    >
      <ul className="grid grid-cols-5">
        {PORTAL_NAV.map((n) => (
          <li key={n.href}>
            <Link
              href={n.href}
              aria-current={isActive(path, n.href) ? "page" : undefined}
              className={cn(
                "relative flex h-14 items-center justify-center text-[13px]",
                isActive(path, n.href) ? "font-semibold text-ink" : "text-ink-3",
              )}
            >
              {isActive(path, n.href) && <span aria-hidden="true" className="absolute inset-x-4 top-0 h-0.5 bg-ink" />}
              {n.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
