"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

type Landing = { referrer: string; utm_source: string; utm_medium: string; utm_campaign: string };

// Session-level attribution: the landing referrer/UTMs are reused for every event in the visit,
// so a call tap on page 3 is still credited to the original source (Google, ChatGPT, Instagram...).
function getLanding(): Landing {
  const empty: Landing = { referrer: "", utm_source: "", utm_medium: "", utm_campaign: "" };
  try {
    const saved = sessionStorage.getItem("mplds_landing");
    if (saved) return JSON.parse(saved) as Landing;
    const params = new URLSearchParams(window.location.search);
    const landing: Landing = {
      referrer: document.referrer,
      utm_source: params.get("utm_source") ?? "",
      utm_medium: params.get("utm_medium") ?? "",
      utm_campaign: params.get("utm_campaign") ?? "",
    };
    sessionStorage.setItem("mplds_landing", JSON.stringify(landing));
    return landing;
  } catch {
    return empty;
  }
}

// Mike's own devices: open any page once with ?team=1 to stop counting this browser (?team=0 undoes it)
function isTeam(): boolean {
  try {
    const p = new URLSearchParams(window.location.search).get("team");
    if (p === "1") localStorage.setItem("mplds_team", "1");
    if (p === "0") localStorage.removeItem("mplds_team");
    return localStorage.getItem("mplds_team") === "1";
  } catch {
    return false;
  }
}

export function track(type: string, label?: string) {
  if (typeof window === "undefined") return;
  if (isTeam()) return;
  const body = JSON.stringify({ type, label, path: window.location.pathname, ...getLanding() });
  if (navigator.sendBeacon) {
    navigator.sendBeacon("/api/track", new Blob([body], { type: "application/json" }));
  } else {
    fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
  }
}

export function Tracker() {
  const pathname = usePathname();

  useEffect(() => {
    track("pageview");
  }, [pathname]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!link) return;
      const href = link.getAttribute("href") ?? "";
      if (href.startsWith("tel:")) track("call_click", href.replace(/\D/g, "").slice(-10));
      else if (href.startsWith("mailto:")) track("email_click");
    }
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
