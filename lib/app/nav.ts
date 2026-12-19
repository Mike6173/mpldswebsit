// Navigation for both sides. Keep the portal to these five, nothing nested.

export const PORTAL_NAV = [
  { href: "/portal", label: "Overview" },
  { href: "/portal/leads", label: "Leads" },
  { href: "/portal/reviews", label: "Reviews" },
  { href: "/portal/work", label: "Work" },
  { href: "/portal/requests", label: "Requests" },
] as const;

export type AdminSection = { slug: string; label: string; key: string };

// `key` is the "g then key" shortcut
export const ADMIN_NAV: AdminSection[] = [
  { slug: "", label: "Dashboard", key: "h" },
  { slug: "accounts", label: "All clients", key: "a" },
  { slug: "clients", label: "Websites", key: "c" },
  { slug: "tickets", label: "Requests", key: "i" },
  { slug: "settings", label: "Settings", key: "," },
];
