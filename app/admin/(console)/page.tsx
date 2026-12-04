import Link from "next/link";
import { io } from "next/cache";
import { AdminTopbar } from "@/components/app/admin/topbar";
import { requireAdmin } from "@/lib/app/auth";
import { listClients } from "@/lib/app/data";

export const metadata = { title: "Admin" };

export default async function AdminHome() {
  const viewer = await requireAdmin();
  const clients = await listClients(viewer);
  await io();
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  return (
    <div>
      <AdminTopbar title="Home" />
      <p className="mt-4 text-ink-3">{today}. The full command center (health table, tasks, alerts) arrives in Phase 4.</p>
      <h2 className="mt-8 text-[15px] font-semibold">Clients</h2>
      <ul className="mt-2 border-t border-line">
        {clients.map((c) => (
          <li key={c.id} className="grid grid-cols-[1fr_auto] gap-4 border-b border-line py-2.5 sm:grid-cols-[1.4fr_1fr_1fr_auto]">
            <Link href={`/admin/clients/${c.slug}`} className="font-medium hover:text-accent">
              {c.name}
            </Link>
            <span className="hidden text-ink-2 sm:block">{c.industry}</span>
            <span className="hidden text-ink-3 sm:block">{c.service_area.slice(0, 3).join(", ")}</span>
            <span className="text-ink-3 capitalize">{c.status}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
