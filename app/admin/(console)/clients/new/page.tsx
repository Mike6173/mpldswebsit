import Link from "next/link";
import { PageHeader, Panel } from "@/components/app/admin/crm";
import { NewProfileForm } from "@/components/app/admin/client-forms";
import { requireAdmin } from "@/lib/app/auth";

export const metadata = { title: "New client profile" };

export default async function NewClientPage() {
  await requireAdmin();
  return (
    <div>
      <p className="mb-2 text-[13px]">
        <Link href="/admin/clients" className="text-st-new hover:underline">
          Clients
        </Link>
      </p>
      <PageHeader title="New client" />
      <Panel className="max-w-xl">
        <p className="text-ink-2">
          One profile per website. After you create it, add the email of whoever
          should see it. If someone owns two businesses, add their email to both
          profiles and they can switch between them.
        </p>
        <div className="mt-5">
          <NewProfileForm />
        </div>
      </Panel>
    </div>
  );
}
