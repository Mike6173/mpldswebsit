import { Suspense } from "react";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/app/auth/shell";
import { AdminCodeForm } from "@/components/app/auth/forms";
import { getViewer } from "@/lib/app/auth";

export const metadata = { title: "Check your email" };

async function Gate() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (viewer.role !== "admin") redirect("/portal");
  if (viewer.demo) redirect("/admin");
  return (
    <>
      <p className="mb-8 text-[17px] leading-relaxed text-ink-2">
        I sent a 6-digit code to <span className="font-medium text-ink">{viewer.email}</span>. It works for 10 minutes.
      </p>
      <AdminCodeForm />
    </>
  );
}

export default function VerifyPage() {
  return (
    <AuthShell title="Check your email" footer={<span />}>
      <Suspense fallback={null}>
        <Gate />
      </Suspense>
    </AuthShell>
  );
}
