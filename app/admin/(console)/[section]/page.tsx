import { notFound } from "next/navigation";
import { AdminTopbar } from "@/components/app/admin/topbar";
import { requireAdmin } from "@/lib/app/auth";
import { ADMIN_NAV } from "@/lib/app/nav";

// Placeholder for sections not built yet. Each phase replaces one with a real route.
export default async function AdminSection({ params }: { params: Promise<{ section: string }> }) {
  await requireAdmin();
  const { section } = await params;
  const item = ADMIN_NAV.find((n) => n.slug === section && n.slug !== "");
  if (!item) notFound();
  return (
    <div>
      <AdminTopbar title={item.label} />
      <p className="mt-4 max-w-2xl text-ink-2">{item.about}</p>
      <p className="mt-2 text-ink-3">Planned for Phase {item.phase}.</p>
    </div>
  );
}
