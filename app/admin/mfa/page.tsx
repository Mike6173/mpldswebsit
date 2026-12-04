import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { MfaForm } from "@/components/app/auth/mfa-form";
import { getViewer } from "@/lib/app/auth";

export const metadata = { title: "Two-step sign-in" };

async function Gate() {
  const viewer = await getViewer();
  if (!viewer) redirect("/login");
  if (viewer.role !== "admin") redirect("/portal");
  if (viewer.demo) redirect("/admin");
  return <MfaForm />;
}

export default function MfaPage() {
  return (
    <main id="main" className="mx-auto w-full max-w-md px-5 py-16">
      <Logo className="text-[15px]" />
      <h1 className="mt-12 text-[clamp(2rem,6vw,3rem)]">Two-step sign-in</h1>
      <p className="mt-4 text-ink-2">The admin side holds every client&apos;s data, so it needs a code from your authenticator app.</p>
      <div className="mt-8">
        <Suspense fallback={null}>
          <Gate />
        </Suspense>
      </div>
    </main>
  );
}
