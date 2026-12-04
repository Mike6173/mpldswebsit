// Keeps every admin page (console and 2FA screen) out of search engines.
export const metadata = { title: { default: "Admin", template: "%s | MPLDS admin" }, robots: { index: false, follow: false } };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return children;
}
