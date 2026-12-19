// Page lists for both sides. The menus themselves are built in app/admin/(console)/layout.tsx
// and app/portal/layout.tsx with components/app/shell.tsx. ADMIN_NAV drives the Cmd K
// palette and the "g then key" shortcuts.

export type AdminSection = { slug: string; label: string; key: string };

// `key` is the "g then key" shortcut
export const ADMIN_NAV: AdminSection[] = [
  { slug: "", label: "Dashboard", key: "h" },
  { slug: "accounts", label: "All clients", key: "a" },
  { slug: "clients", label: "Websites", key: "c" },
  { slug: "tickets", label: "Requests", key: "i" },
  { slug: "settings", label: "Settings", key: "," },
];
