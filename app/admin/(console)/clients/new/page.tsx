import Link from "next/link";
import { AdminTopbar } from "@/components/app/admin/topbar";
import { NewProfileForm } from "@/components/app/admin/client-forms";
import { requireAdmin } from "@/lib/app/auth";

export const metadata = { title: "New client profile" };

export default async function NewClientPage() {
  await requireAdmin();
  return (
    <div>
      <AdminTopbar title="New client profile">
        <Link href="/admin/clients" className="text-[13px] text-ink-3 hover:text-ink">
          All clients
        </Link>
      </AdminTopbar>
      <p className="mt-4 max-w-xl text-ink-2">
        One profile per website. After you create it, add the email of whoever should see it. If someone owns two businesses, add their
        email to both profiles and they can switch between them.
      </p>
      <div className="mt-6">
        <NewProfileForm />
      </div>
    </div>
  );
}
