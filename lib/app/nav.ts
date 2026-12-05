// Navigation for both sides. Keep the portal to these five, nothing nested.

export const PORTAL_NAV = [
  { href: "/portal", label: "Overview" },
  { href: "/portal/leads", label: "Leads" },
  { href: "/portal/reviews", label: "Reviews" },
  { href: "/portal/work", label: "Work" },
  { href: "/portal/requests", label: "Requests" },
] as const;

export type AdminSection = { slug: string; label: string; key: string };

// `key` is the "g then key" shortcut. Clients are listed under these in the sidebar.
export const ADMIN_NAV: AdminSection[] = [
  { slug: "", label: "Home", key: "h" },
  { slug: "tickets", label: "Requests", key: "i" },
  { slug: "settings", label: "Settings", key: "," },
];
