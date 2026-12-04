import { notFound } from "next/navigation";
import { requireClient } from "@/lib/app/auth";
import { PORTAL_NAV } from "@/lib/app/nav";

// Placeholder for portal tabs until Phase 2 replaces each with its own page.
const COPY: Record<string, string> = {
  leads: "Every call and form from your website and Google listing, and where each one came from.",
  reviews: "Your Google rating, new reviews and my replies.",
  work: "Everything I've done for you, month by month, plus your monthly reports.",
  requests: "Send me anything you need changed or added, and follow along until it's done.",
};

export default async function PortalTab({ params }: { params: Promise<{ tab: string }> }) {
  await requireClient();
  const { tab } = await params;
  const item = PORTAL_NAV.find((n) => n.href === `/portal/${tab}`);
  if (!item || !COPY[tab]) notFound();
  return (
    <div className="max-w-2xl">
      <h1 className="text-[clamp(2rem,5vw,3.25rem)]">{item.label}</h1>
      <p className="mt-4 text-lg leading-relaxed text-ink-2">{COPY[tab]}</p>
    </div>
  );
}
