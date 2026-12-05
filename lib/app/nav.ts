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
  { slug: "", label: "Home", key: "h" },
  { slug: "clients", label: "Clients", key: "c" },
  { slug: "tasks", label: "Tasks", key: "t" },
  { slug: "tickets", label: "Requests", key: "i" },
  { slug: "leads", label: "Leads", key: "l" },
  { slug: "seo", label: "SEO Tools", key: "s" },
  { slug: "local", label: "Local", key: "o" },
  { slug: "ai-visibility", label: "AI Visibility", key: "a" },
  { slug: "reports", label: "Reports", key: "r" },
  { slug: "revenue", label: "Revenue", key: "v" },
  { slug: "settings", label: "Settings", key: "," },
];
