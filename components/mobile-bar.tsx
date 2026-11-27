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
        <div id="quick-contact" role="dialog" aria-labelledby="quick-contact-title" className="w-72 bg-white border-t-4 border-navy p-4 shadow-[0_20px_50px_-15px_rgba(11,31,59,0.5)] animate-[popin_.25s_ease-out]">
          <p id="quick-contact-title" className="font-heading text-xl font-extrabold text-navy">Need a hand?</p>
          <p className="mt-1 text-[15px] text-gray-700">Call Mike or send a quick message for a free quote.</p>
          <div className="mt-4 grid gap-2">
            <a href={PHONE_HREF} className="flex items-center justify-center gap-2 bg-accent text-white font-bold py-3 text-[16px]">
              <PhoneIcon className="w-4 h-4" /> Call {PHONE}
            </a>
            <Link href="/contact" onClick={() => track("popup_click", "quote")} className="flex items-center justify-center border-2 border-navy text-navy font-bold py-2.5 text-[16px]">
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
        className="flex items-center gap-2 bg-accent px-5 py-3.5 text-[16px] font-bold text-white shadow-[0_12px_30px_-8px_rgba(217,72,31,0.65)]"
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
