"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  createSupabaseBrowserClient,
  isSupabaseBrowserConfigured,
} from "@/lib/supabase/client";
import { AlertCircle, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const configured = isSupabaseBrowserConfigured();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // MFA Challenge inline after password sign-in if already enrolled
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState("");

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    if (!configured || loading) return;
    setError(null);
    setLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      const { data: factors } = await supabase.auth.mfa.listFactors();
      const totp = (factors?.totp ?? []).find((f) => f.status === "verified");

      if (totp && aal?.currentLevel !== "aal2") {
        setMfaFactorId(totp.id);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyMfa(e: React.FormEvent) {
    e.preventDefault();
    if (!mfaFactorId || loading) return;
    setError(null);
    setLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { data: challenge, error: challengeErr } =
        await supabase.auth.mfa.challenge({ factorId: mfaFactorId });

      if (challengeErr || !challenge) {
        setError(challengeErr?.message || "Unable to start MFA challenge.");
        return;
      }

      const { error: verifyErr } = await supabase.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: challenge.id,
        code: mfaCode.trim(),
      });

      if (verifyErr) {
        setError(verifyErr.message);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "MFA verification failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF3E3] text-[#00563E] flex items-center justify-center p-6">
      <div className="max-w-md w-full rounded-3xl border border-[#00563E]/15 bg-[#EFE7D3]/65 p-8 md:p-10 shadow-sm">
        <div className="flex items-center justify-between mb-6">
          <Image
            src="/logo.png"
            alt="D25"
            width={56}
            height={32}
            className="h-8 w-auto object-contain"
          />
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#277F53]">
            <Lock size={14} />
            Internal Workspace
          </span>
        </div>

        <h1 className="font-heading text-3xl font-bold mb-2">
          {mfaFactorId ? "Two-Factor Verification" : "D25 Team Sign In"}
        </h1>
        <p className="text-sm text-[#2B5949] mb-6">
          {mfaFactorId
            ? "Enter the 6-digit authenticator code for your account."
            : "Sign in with your authorized D25 team account."}
        </p>

        {!configured && (
          <div className="rounded-2xl border border-amber-700/25 bg-amber-50 p-4 text-xs text-amber-900 mb-6 space-y-1.5">
            <p className="font-semibold">Supabase environment variables missing</p>
            <p>
              Set <code>NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
              <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code>, and{" "}
              <code>SUPABASE_SERVICE_ROLE_KEY</code> in <code>.env.local</code>{" "}
              and run the migration in <code>supabase/migrations/0001_d25_v2_schema.sql</code>.
            </p>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-xl border border-red-700/25 bg-red-50 p-3.5 text-sm text-red-900 mb-5"
          >
            <AlertCircle size={17} className="shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {!mfaFactorId ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-medium mb-1.5"
              >
                Work Email
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@d25.studio"
                className="w-full rounded-xl border border-[#00563E]/20 bg-[#FAF3E3] px-4 py-3 text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium mb-1.5"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-[#00563E]/20 bg-[#FAF3E3] px-4 py-3 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={!configured || loading}
              className="w-full rounded-full bg-[#277F53] text-white py-3.5 text-sm font-semibold hover:bg-[#00563E] transition-colors disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyMfa} className="space-y-4">
            <div>
              <label
                htmlFor="mfa-code"
                className="block text-sm font-medium mb-1.5"
              >
                Authenticator Code
              </label>
              <input
                id="mfa-code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                placeholder="123456"
                className="w-full rounded-xl border border-[#00563E]/20 bg-[#FAF3E3] px-4 py-3 text-center tracking-[0.35em] text-lg font-mono"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#277F53] text-white py-3.5 text-sm font-semibold hover:bg-[#00563E] transition-colors disabled:opacity-60"
            >
              {loading ? "Verifying..." : "Verify Code"}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-xs text-[#2B5949] hover:text-[#00563E] underline underline-offset-4"
          >
            Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}
