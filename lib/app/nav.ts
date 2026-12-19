// Navigation for both sides. The portal tab bar keeps to these five, nothing nested.
// Website forms (/portal/forms) sits in the side menu and is linked from Leads.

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
  { slug: "clients", label: "Clients", key: "c" },
  { slug: "tickets", label: "Requests", key: "i" },
  { slug: "settings", label: "Settings", key: "," },
];
