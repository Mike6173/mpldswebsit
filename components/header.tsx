"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { PhoneIcon } from "@/components/blocks";
import { BRAND, PHONE, PHONE_HREF, TOWN, STATE } from "@/lib/site";

type NavLink = { label: string; href: string };
type NavItem = NavLink & { id?: MenuId; children?: NavLink[] };
type MenuId = "web" | "about";

const NAV: NavItem[] = [
  {
    id: "web",
    label: "Websites & Apps",
    href: "/services/web-design",
    children: [
      { label: "Website & App Development", href: "/services/web-design" },
      { label: "Website Portfolio", href: "/portfolio" },
    ],
  },
  { label: "Social Media", href: "/services/social-media" },
  { label: "Tech & AI Consulting", href: "/services/tech-consulting" },
  {
    id: "about",
    label: "About",
    href: "/about",
    children: [
      { label: "About Mike", href: "/about" },
      { label: "Areas I serve", href: "/locations" },
      { label: "Guides", href: "/blog" },
      { label: "Newsletter", href: "/newsletter" },
    ],
  },
];

function Chevron() {
  return (
    <svg className="w-3.5 h-3.5 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
  );
}

// Only one menu open at a time. Opens on hover or click, closes after the pointer leaves for a moment.
function useMenus(pathname: string | null) {
  const [open, setOpen] = useState<MenuId | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const cancel = () => window.clearTimeout(timer.current);
  useEffect(() => setOpen(null), [pathname]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      cancel();
    };
  }, []);
  return {
    open,
    show: (m: MenuId) => { cancel(); setOpen(m); },
    hide: () => { cancel(); timer.current = window.setTimeout(() => setOpen(null), 300); },
    toggle: (m: MenuId) => { cancel(); setOpen((cur) => (cur === m ? null : m)); },
  };
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menus = useMenus(pathname);

  useEffect(() => setOpen(false), [pathname]);
  if (pathname?.startsWith("/dashboard")) return null;

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="bg-navy text-white text-[13px]">
        <div className="max-w-7xl mx-auto px-4 h-9 flex items-center justify-between gap-4">
          <p className="truncate">Websites, apps, social media and AI help · {TOWN}, {STATE}</p>
          <a href={PHONE_HREF} className="hidden sm:flex items-center gap-1.5 font-semibold hover:text-[#8cc4f5]">
            <PhoneIcon className="w-3.5 h-3.5" /> Call {PHONE}
          </a>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 h-[72px] flex items-center justify-between gap-4">
        <Link href="/" className="flex-shrink-0" aria-label={`${BRAND} home`}>
          <Logo className="text-[16px] sm:text-[19px]" />
        </Link>

        <nav className="hidden lg:flex items-center" aria-label="Main navigation">
          {NAV.map((item) =>
            item.children && item.id ? (
              <div key={item.label} className="relative">
                <button
                  type="button"
                  onClick={() => menus.toggle(item.id!)}
                  onMouseEnter={() => menus.show(item.id!)}
                  onMouseLeave={menus.hide}
                  aria-expanded={menus.open === item.id}
                  aria-controls={`menu-${item.id}`}
                  className={`flex items-center gap-1 px-3 py-2 text-[15px] font-semibold whitespace-nowrap hover:text-accent-dark ${menus.open === item.id ? "text-accent-dark" : "text-navy"}`}
                >
                  {item.label} <Chevron />
                </button>
                {menus.open === item.id && (
                  <div id={`menu-${item.id}`} onMouseEnter={() => menus.show(item.id!)} onMouseLeave={menus.hide} className="absolute left-0 top-full z-50 pt-1">
                    <ul className="w-64 bg-white border border-gray-300 shadow-[0_12px_32px_rgba(14,50,96,0.14)] py-2">
                      {item.children.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} className="block px-4 py-2 text-sm text-gray-800 hover:bg-paper hover:text-accent-dark">{c.label}</Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ) : (
              <Link key={item.href} href={item.href} className="px-3 py-2 text-[15px] font-semibold text-navy whitespace-nowrap hover:text-accent-dark">
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Link href="/contact" className="hidden xl:inline-flex items-center border-2 border-navy text-navy hover:bg-navy hover:text-white font-bold px-4 py-2 text-[15px] whitespace-nowrap">
            Get a quote
          </Link>
          <a href={PHONE_HREF} className="inline-flex items-center gap-2 bg-accent hover:bg-accent-dark text-white font-bold px-4 py-2.5 text-[15px] whitespace-nowrap">
            <PhoneIcon className="w-4 h-4" />
            <span className="hidden sm:inline">{PHONE}</span>
            <span className="sm:hidden">Call</span>
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 border border-gray-300 text-navy"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              {open ? <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" /> : <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-menu" className="lg:hidden border-t border-gray-200 bg-white max-h-[calc(100dvh-108px)] overflow-y-auto overscroll-contain">
          <div className="max-w-7xl mx-auto px-4 py-4 grid gap-5">
            <div className="grid gap-2">
              <a href={PHONE_HREF} className="flex items-center justify-center gap-2 bg-accent text-white font-bold py-3.5 text-lg">
                <PhoneIcon /> Call {PHONE}
              </a>
              <Link href="/contact" className="flex items-center justify-center border-2 border-navy text-navy font-bold py-3 text-lg">
                Get a free quote
              </Link>
            </div>
            <ul className="border-t-2 border-navy">
              <li><Link href="/" className="block py-3 font-heading font-bold text-navy border-b border-gray-200">Home</Link></li>
              {NAV.map((item) =>
                item.children ? (
                  <li key={item.label} className="border-b border-gray-200 py-3">
                    <p className="font-heading font-bold text-navy">{item.label}</p>
                    <ul className="mt-1">
                      {item.children.map((c) => (
                        <li key={c.href}><Link href={c.href} className="block py-1.5 text-gray-800">{c.label}</Link></li>
                      ))}
                    </ul>
                  </li>
                ) : (
                  <li key={item.label}><Link href={item.href} className="block py-3 font-heading font-bold text-navy border-b border-gray-200">{item.label}</Link></li>
                ),
              )}
              <li><Link href="/contact" className="block py-3 font-heading font-bold text-navy border-b border-gray-200">Contact</Link></li>
            </ul>
          </div>
        </div>
      )}
    </header>
  );
}
