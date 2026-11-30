"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Logo } from "@/components/logo";
import { PhoneIcon } from "@/components/blocks";
import { BRAND, PHONE, PHONE_HREF } from "@/lib/site";

type NavLink = { label: string; href: string; note?: string };
type MenuId = "services" | "work" | "locations" | "about";
type NavItem = NavLink & { id?: MenuId; children?: NavLink[] };
export type NavArea = { name: string; slug: string; towns: { name: string; slug: string }[] };

function buildNav(): NavItem[] {
  return [
    {
      id: "services",
      label: "Services",
      href: "/services",
      children: [
        { label: "Website & App Development", href: "/services/web-design", note: "Any platform, built to show up on Google" },
        { label: "Social Media", href: "/services/social-media", note: "Posting and automation" },
        { label: "Tech & AI Consulting", href: "/services/tech-consulting", note: "AI tools and automations" },
        { label: "Small business websites", href: "/services/small-business-website-design" },
        { label: "Websites for new businesses", href: "/services/new-business-website" },
        { label: "Website redesign", href: "/services/website-redesign" },
        { label: "Affordable web design", href: "/services/affordable-website-design" },
        { label: "Business automation", href: "/services/business-automation" },
        { label: "All services", href: "/services" },
      ],
    },
    {
      id: "work",
      label: "Work",
      href: "/portfolio",
      children: [
        { label: "All work", href: "/portfolio", note: "Every site I've built" },
        { label: "Work by industry", href: "/industries", note: "Restoration, cleaning, painting and more" },
      ],
    },
    { id: "locations", label: "Locations", href: "/locations" },
    { label: "Pricing", href: "/pricing" },
    { label: "Guides", href: "/blog" },
    {
      id: "about",
      label: "About",
      href: "/about",
      children: [
        { label: "About Mike", href: "/about" },
        { label: "Newsletter", href: "/newsletter" },
        { label: "Contact", href: "/contact" },
      ],
    },
  ];
}

function Chevron({ open }: { open: boolean }) {
  return (
    <svg className={`h-3.5 w-3.5 opacity-50 transition-transform duration-300 ${open ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

// One menu open at a time. Opens on hover or click, closes shortly after the pointer leaves.
function useMenus(pathname: string | null) {
  const [open, setOpen] = useState<MenuId | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const cancel = () => window.clearTimeout(timer.current);
  useEffect(() => setOpen(null), [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    // A tap outside the header closes any open menu (tablets have no hover)
    const onDown = (e: PointerEvent) => {
      if (!(e.target as Element | null)?.closest?.("header")) setOpen(null);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
      cancel();
    };
  }, []);
  return {
    open,
    show: (m: MenuId) => { cancel(); setOpen(m); },
    hide: () => { cancel(); timer.current = window.setTimeout(() => setOpen(null), 250); },
    // Click only opens: hovering already opened it, so a toggle here would snap it shut.
    toggle: (m: MenuId) => { cancel(); setOpen(m); },
  };
}

export function Header({ areas }: { areas: NavArea[] }) {
  const NAV = buildNav();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menus = useMenus(pathname);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  if (pathname?.startsWith("/dashboard")) return null;
  const active = (href: string) => pathname === href || (href !== "/" && pathname?.startsWith(href + "/"));

  return (
    // No blur while the phone menu is open: backdrop-filter traps the fixed menu panel inside the header.
    <header className={`sticky top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-300 ${open ? "bg-paper shadow-[0_1px_0_rgba(15,17,21,0.08)]" : scrolled ? "bg-paper/80 shadow-[0_1px_0_rgba(15,17,21,0.08)] backdrop-blur-xl" : "bg-paper"}`}>
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-4 px-5 md:px-8">
        <Link href="/" className="flex-shrink-0" aria-label={`${BRAND} home`}>
          <Logo className="text-[15px] sm:text-[17px]" />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV.map((item) =>
            item.id === "locations" ? (
              <div key={item.label} onMouseEnter={() => menus.show("locations")} onMouseLeave={menus.hide}>
                <button
                  type="button"
                  onClick={() => menus.toggle("locations")}
                  aria-expanded={menus.open === "locations"}
                  aria-controls="menu-locations"
                  className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-[15px] transition-colors hover:bg-black/5 ${menus.open === "locations" || pathname?.startsWith("/locations") ? "text-ink" : "text-ink-2"}`}
                >
                  Locations <Chevron open={menus.open === "locations"} />
                </button>
                <AnimatePresence>
                  {menus.open === "locations" && (
                    <motion.div
                      id="menu-locations"
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2 }}
                      className="absolute inset-x-0 top-full z-50 px-5 pt-2 md:px-8"
                    >
                      <div className="mx-auto grid max-h-[calc(100vh-110px)] max-w-6xl grid-cols-[1.6fr_1fr_0.8fr] gap-10 overflow-y-auto rounded-3xl border border-black/5 bg-white p-8 shadow-[0_24px_60px_-20px_rgba(15,17,21,0.3)]">
                        {areas.map((a) => (
                          <div key={a.slug}>
                            <Link href={`/locations/${a.slug}`} className="block border-b border-ink/15 pb-2 text-[15px] font-semibold text-ink hover:text-accent">{a.name}</Link>
                            <ul className={`mt-3 gap-x-6 text-[14px] leading-7 ${a.towns.length > 12 ? "columns-3" : a.towns.length > 6 ? "columns-2" : ""}`}>
                              {a.towns.map((t) => (
                                <li key={t.slug}><Link href={`/locations/${t.slug}`} className="text-ink-2 hover:text-ink">{t.name}</Link></li>
                              ))}
                            </ul>
                          </div>
                        ))}
                        <p className="col-span-3 border-t border-ink/10 pt-4 text-[14px]">
                          <Link href="/locations" className="font-medium text-ink hover:text-accent">See every area I serve</Link>
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : item.children && item.id ? (
              <div key={item.label} className="relative" onMouseEnter={() => menus.show(item.id!)} onMouseLeave={menus.hide}>
                <button
                  type="button"
                  onClick={() => menus.toggle(item.id!)}
                  aria-expanded={menus.open === item.id}
                  aria-controls={`menu-${item.id}`}
                  className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-[15px] transition-colors hover:bg-black/5 ${menus.open === item.id || item.children.some((c) => active(c.href)) ? "text-ink" : "text-ink-2"}`}
                >
                  {item.label} <Chevron open={menus.open === item.id} />
                </button>
                <AnimatePresence>
                  {menus.open === item.id && (
                    <motion.div
                      id={`menu-${item.id}`}
                      initial={{ opacity: 0, y: -6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -6, scale: 0.98 }}
                      transition={{ duration: 0.2 }}
                      className="absolute left-1/2 top-full z-50 -translate-x-1/2 pt-2"
                    >
                      <ul className="max-h-[calc(100vh-110px)] w-80 overflow-y-auto rounded-2xl border border-black/5 bg-white p-2 shadow-[0_24px_60px_-20px_rgba(15,17,21,0.3)]">
                        {item.children.map((c) => (
                          <li key={c.href + c.label}>
                            <Link href={c.href} className="block rounded-xl px-4 py-3 transition-colors hover:bg-paper">
                              <span className="block text-[15px] font-medium text-ink">{c.label}</span>
                              {c.note && <span className="block text-[13px] text-ink-3">{c.note}</span>}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-2 text-[15px] transition-colors hover:bg-black/5 ${active(item.href) ? "text-ink" : "text-ink-2"}`}
              >
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <a href={PHONE_HREF} className="hidden items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-[15px] text-ink-2 transition-colors hover:text-ink xl:flex">
            <PhoneIcon /> {PHONE}
          </a>
          <Link href="/contact" className="hidden whitespace-nowrap rounded-full bg-ink px-5 py-2.5 text-[15px] font-medium text-white transition-transform duration-300 hover:-translate-y-0.5 sm:inline-flex">
            Get a quote
          </Link>
          <a href={PHONE_HREF} className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-ink text-white sm:hidden" aria-label={`Call ${PHONE}`}>
            <PhoneIcon />
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-ink/15 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              {open ? <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" /> : <path strokeLinecap="round" d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-x-0 bottom-0 top-[76px] overflow-y-auto overscroll-contain bg-paper lg:hidden"
          >
            <nav className="mx-auto max-w-7xl px-5 pb-16 pt-4" aria-label="Mobile">
              <ul>
                {[{ label: "Home", href: "/" } as NavItem, ...NAV].map((item, i) => (
                  <motion.li key={item.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i }} className="border-b border-ink/10 py-4">
                    <Link href={item.href} className="text-3xl font-semibold tracking-tight">{item.label}</Link>
                    {item.id === "locations" && (
                      <ul className="mt-2 grid gap-1">
                        {areas.map((a) => (
                          <li key={a.slug}><Link href={`/locations/${a.slug}`} className="block py-1 text-[17px] text-ink-2">{a.name}</Link></li>
                        ))}
                      </ul>
                    )}
                    {item.children && (
                      <ul className="mt-2 grid gap-1">
                        {item.children.map((c) => (
                          <li key={c.href + c.label}><Link href={c.href} className="block py-1 text-[17px] text-ink-2">{c.label}</Link></li>
                        ))}
                      </ul>
                    )}
                  </motion.li>
                ))}
              </ul>
              <div className="mt-8 grid gap-3">
                <Link href="/contact" className="rounded-full bg-ink py-4 text-center text-[17px] font-medium text-white">Get a free quote</Link>
                <a href={PHONE_HREF} className="flex items-center justify-center gap-2 rounded-full border border-ink/20 py-4 text-[17px] font-medium"><PhoneIcon /> Call {PHONE}</a>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
