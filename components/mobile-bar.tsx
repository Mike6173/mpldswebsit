"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { PhoneIcon } from "@/components/blocks";
import { track } from "@/components/tracker";
import { PHONE, PHONE_HREF } from "@/lib/site";

// Small floating button on phones. Tapping it pops up Call / Get a quote.
// A floating button avoids the gap Safari leaves under bars pinned to the very bottom.
const HIDDEN_ON = ["/contact", "/dashboard", "/privacy-policy"];

export function MobileBar() {
  const pathname = usePathname();
  const [show, setShow] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 360);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  if (HIDDEN_ON.some((p) => pathname?.startsWith(p))) return null;

  function toggle() {
    setOpen((o) => {
      if (!o) track("popup_view");
      return !o;
    });
  }

  return (
    <div
      className={`fixed right-4 z-40 flex flex-col items-end gap-3 transition-all duration-300 sm:hidden ${show || open ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"}`}
      style={{ bottom: "calc(1rem + env(safe-area-inset-bottom))" }}
    >
      {open && (
        <div id="quick-contact" role="dialog" aria-labelledby="quick-contact-title" className="w-72 rounded-3xl bg-white p-5 shadow-[0_24px_60px_-15px_rgba(15,17,21,0.4)] animate-[popin_.25s_ease-out]">
          <p id="quick-contact-title" className="text-xl font-semibold tracking-tight">Need a hand?</p>
          <p className="mt-1 text-[15px] text-ink-2">Call Mike or send a quick message for a free quote.</p>
          <div className="mt-4 grid gap-2">
            <a href={PHONE_HREF} className="flex items-center justify-center gap-2 rounded-full bg-ink py-3.5 text-[16px] font-medium text-white">
              <PhoneIcon className="w-4 h-4" /> Call {PHONE}
            </a>
            <Link href="/contact" onClick={() => track("popup_click", "quote")} className="flex items-center justify-center rounded-full border border-ink/20 py-3 text-[16px] font-medium">
              Get a free quote
            </Link>
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls="quick-contact"
        className="flex items-center gap-2 rounded-full bg-ink px-5 py-3.5 text-[16px] font-medium text-white shadow-[0_14px_34px_-10px_rgba(15,17,21,0.6)]"
      >
        {open ? (
          <>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
              <path strokeLinecap="round" d="M6 6l12 12M18 6L6 18" />
            </svg>
            Close
          </>
        ) : (
          <>
            <PhoneIcon className="w-4 h-4" /> Get a quote
          </>
        )}
      </button>
    </div>
  );
}
