"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createSupabaseBrowserClient, isSupabaseBrowserConfigured } from "@/lib/supabase/client";
import { ShieldCheck, AlertCircle, CheckCircle2 } from "lucide-react";

export default function AdminSecurityEnrollmentPage() {
  const router = useRouter();
  const [qrSvg, setQrSvg] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [hasVerifiedFactor, setHasVerifiedFactor] = useState(false);
  const [code, setCode] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(() => isSupabaseBrowserConfigured());

  useEffect(() => {
    if (!isSupabaseBrowserConfigured()) {
      return;
    }

    async function loadFactors() {
      const supabase = createSupabaseBrowserClient();
      const { data: userRes } = await supabase.auth.getUser();
      if (!userRes.user) {
        router.push("/admin/login");
        return;
      }

      const { data: factors } = await supabase.auth.mfa.listFactors();
      const verified = (factors?.totp ?? []).find((f) => f.status === "verified");
      if (verified) {
        setHasVerifiedFactor(true);
        setFactorId(verified.id);
      }
      setLoading(false);
    }

    loadFactors();
  }, [router]);

  async function startEnrollment() {
    setError(null);
    const supabase = createSupabaseBrowserClient();
    const { data, error: enrollErr } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "D25 CTO Authenticator",
    });

    if (enrollErr || !data) {
      setError(enrollErr?.message || "Could not start MFA enrollment.");
      return;
    }

    setFactorId(data.id);
    setQrSvg(data.totp.qr_code);
    setSecret(data.totp.secret);
  }

  async function verifyCode(e: React.FormEvent) {
    e.preventDefault();
    if (!factorId) return;
    setError(null);

    const supabase = createSupabaseBrowserClient();
    const { data: challenge, error: chErr } = await supabase.auth.mfa.challenge({
      factorId,
    });
    if (chErr || !challenge) {
      setError(chErr?.message || "Failed to initiate MFA challenge.");
      return;
    }

    const { error: verErr } = await supabase.auth.mfa.verify({
      factorId,
      challengeId: challenge.id,
      code: code.trim(),
    });

    if (verErr) {
      setError(verErr.message);
      return;
    }

    setStatusMsg("MFA verified. Redirecting to Admin Workspace...");
    setTimeout(() => {
      router.push("/admin");
      router.refresh();
    }, 800);
  }

  return (
    <div className="min-h-screen bg-[#FAF3E3] text-[#00563E] flex items-center justify-center p-6">
      <div className="max-w-lg w-full rounded-3xl border border-[#00563E]/15 bg-[#EFE7D3]/65 p-8 space-y-6">
        <div className="flex items-center gap-3">
          <ShieldCheck className="text-[#277F53]" size={28} />
          <div>
            <h1 className="font-heading text-2xl font-bold">
              Multi-Factor Authentication (TOTP)
            </h1>
            <p className="text-xs text-[#2B5949]">
              Required for the CTO System Administrator account
            </p>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-red-700/25 bg-red-50 p-3 text-sm text-red-900">
            <AlertCircle size={17} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {statusMsg && (
          <div className="flex items-start gap-2 rounded-xl border border-emerald-700/25 bg-emerald-50 p-3 text-sm text-emerald-900">
            <CheckCircle2 size={17} className="shrink-0 mt-0.5" />
            <span>{statusMsg}</span>
          </div>
        )}

        {loading ? (
          <p className="text-sm text-[#2B5949]">Checking authenticator status...</p>
        ) : hasVerifiedFactor ? (
          <form onSubmit={verifyCode} className="space-y-4">
            <p className="text-sm text-[#2B5949]">
              Enter the 6-digit code from your authenticator app to upgrade your session to AAL2.
            </p>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              className="w-full rounded-xl border border-[#00563E]/20 bg-[#FAF3E3] px-4 py-3 text-center tracking-[0.35em] font-mono text-lg"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#277F53] text-white py-3 text-sm font-semibold hover:bg-[#00563E] transition-colors"
            >
              Verify Session
            </button>
          </form>
        ) : qrSvg ? (
          <form onSubmit={verifyCode} className="space-y-4">
            <p className="text-sm text-[#2B5949]">
              Scan this QR code in Google Authenticator, Authy, or 1Password, then enter the 6-digit code below.
            </p>
            <div className="bg-white p-4 rounded-2xl inline-block border border-[#00563E]/15">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={qrSvg} alt="TOTP QR Code" className="w-44 h-44" />
            </div>
            {secret && (
              <p className="text-xs font-mono bg-[#FAF3E3] p-2.5 rounded-lg border border-[#00563E]/15 break-all">
                Manual secret: {secret}
              </p>
            )}
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              required
              value={code}
              onChange={(e) => setCode(e.target.value)}
              placeholder="123456"
              className="w-full rounded-xl border border-[#00563E]/20 bg-[#FAF3E3] px-4 py-3 text-center tracking-[0.35em] font-mono text-lg"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#277F53] text-white py-3 text-sm font-semibold hover:bg-[#00563E] transition-colors"
            >
              Confirm &amp; Activate MFA
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-[#2B5949]">
              No verified TOTP authenticator is enrolled yet. Enroll one now to protect CTO administrative actions.
            </p>
            <button
              type="button"
              onClick={startEnrollment}
              className="w-full rounded-full bg-[#277F53] text-white py-3 text-sm font-semibold hover:bg-[#00563E] transition-colors"
            >
              Enroll Authenticator App
            </button>
          </div>
        )}

        <div className="pt-2 text-center">
          <Link
            href="/admin/login"
            className="text-xs text-[#2B5949] hover:text-[#00563E] underline underline-offset-4"
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
