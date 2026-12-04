"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/app/supabase/browser";
import { Button } from "@/components/app/ui/button";
import { Field } from "@/components/app/ui/field";

/** Enrolls a TOTP authenticator on first use, then asks for a code every sign-in. */
export function MfaForm() {
  const router = useRouter();
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const sb = supabaseBrowser();
    (async () => {
      const { data } = await sb.auth.mfa.listFactors();
      const verified = data?.totp.find((f) => f.status === "verified");
      if (verified) return setFactorId(verified.id);
      // Clear half-finished setups from earlier visits so they don't pile up
      for (const f of data?.all ?? []) if (f.status !== "verified") await sb.auth.mfa.unenroll({ factorId: f.id });
      const { data: enrolled, error } = await sb.auth.mfa.enroll({ factorType: "totp", friendlyName: `MPLDS admin ${Date.now()}` });
      if (error || !enrolled) return setError("Couldn't start setup. Reload the page.");
      setFactorId(enrolled.id);
      setQr(enrolled.totp.qr_code);
    })();
  }, []);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (!factorId) return;
    setBusy(true);
    setError(null);
    const { error } = await supabaseBrowser().auth.mfa.challengeAndVerify({ factorId, code: code.trim() });
    setBusy(false);
    if (error) return setError("That code didn't work. Codes change every 30 seconds, so try the current one.");
    router.replace("/admin");
    router.refresh();
  }

  return (
    <form onSubmit={verify} className="grid gap-5">
      {qr && (
        <div>
          <p className="text-[15px] text-ink-2">Scan this with Google Authenticator, 1Password or Authy, then enter the 6-digit code.</p>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={qr} alt="QR code for your authenticator app" className="mt-4 h-48 w-48 rounded-xl bg-white p-2" />
        </div>
      )}
      <Field
        id="code"
        label="6-digit code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        maxLength={6}
        required
        value={code}
        onChange={(e) => setCode(e.target.value)}
      />
      <Button type="submit" size="lg" disabled={busy || !factorId}>
        {busy ? "Checking..." : "Continue"}
      </Button>
      {error && (
        <p role="alert" className="text-[15px] text-bad">
          {error}
        </p>
      )}
    </form>
  );
}
