// Navigation for both sides. Keep the portal to these five, nothing nested.

export const PORTAL_NAV = [
  { href: "/portal", label: "Overview" },
  { href: "/portal/leads", label: "Leads" },
  { href: "/portal/reviews", label: "Reviews" },
  { href: "/portal/work", label: "Work" },
  { href: "/portal/requests", label: "Requests" },
] as const;

export type AdminSection = { slug: string; label: string; key: string; phase: number; about: string };

// `key` is the "g then key" shortcut
export const ADMIN_NAV: AdminSection[] = [
  { slug: "", label: "Home", key: "h", phase: 4, about: "Client health, today's tasks, ticket inbox and alerts." },
  { slug: "clients", label: "Clients", key: "c", phase: 4, about: "Every client and their workspace." },
  { slug: "tasks", label: "Tasks", key: "t", phase: 4, about: "Tasks from nightly checks, tickets and you." },
  { slug: "tickets", label: "Tickets", key: "i", phase: 3, about: "Requests from all clients, with internal notes and SLA timers." },
  { slug: "leads", label: "Leads", key: "l", phase: 4, about: "Calls and forms across clients, status pipeline and CSV export." },
  {
    slug: "seo",
    label: "SEO Tools",
    key: "s",
    phase: 6,
    about: "Search Console explorer, keywords, rank tracking, audits, content, competitors, backlinks.",
  },
  { slug: "local", label: "Local", key: "o", phase: 7, about: "Google Business Profile, local rank grid, citations and review requests." },
  {
    slug: "ai-visibility",
    label: "AI Visibility",
    key: "a",
    phase: 7,
    about: "How often ChatGPT, Gemini, Perplexity and Claude mention each client.",
  },
  { slug: "agent", label: "Agent", key: "g", phase: 9, about: "Run seo-hub strategies on client sites. Every change is a PR you merge." },
  { slug: "reports", label: "Reports", key: "r", phase: 8, about: "Monthly client reports, drafted by Claude and edited by you." },
  { slug: "revenue", label: "Revenue", key: "v", phase: 8, about: "Retainers, commission and MRR." },
  { slug: "settings", label: "Settings", key: ",", phase: 5, about: "API keys, users, client logins, branding and the daily digest." },
];
