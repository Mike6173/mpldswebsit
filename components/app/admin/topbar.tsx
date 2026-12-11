import { PageHeader } from "@/components/app/admin/crm";

/** Page title row. Search and the account menu live in the shell's top bar. */
export function AdminTopbar({ title, children }: { title: string; children?: React.ReactNode }) {
  return <PageHeader title={title} actions={children} />;
}
