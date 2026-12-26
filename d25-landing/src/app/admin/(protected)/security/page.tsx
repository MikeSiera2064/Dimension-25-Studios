import Link from "next/link";
import { getAuthenticatedStaff } from "@/lib/auth";
import { ShieldCheck } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminSecurityStatusPage() {
  const staff = await getAuthenticatedStaff();
  if (!staff) return null;

  return (
    <div className="max-w-2xl space-y-6">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-[#277F53] font-semibold mb-1">
          Account Security
        </p>
        <h1 className="font-heading text-3xl font-bold text-[#00563E]">
          Session &amp; Multi-Factor Authentication
        </h1>
      </header>

      <div className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/50 p-6 space-y-4">
        <div className="flex items-center gap-3">
          <ShieldCheck className="text-[#277F53]" size={24} />
          <div>
            <p className="font-semibold text-[#00563E]">{staff.email}</p>
            <p className="text-xs text-[#2B5949]">
              Assurance Level: <strong>{staff.aal?.toUpperCase() || "AAL1"}</strong> · TOTP Enrolled:{" "}
              <strong>{staff.hasVerifiedMfaFactor ? "Yes" : "No"}</strong>
            </p>
          </div>
        </div>

        <p className="text-sm text-[#2B5949]">
          CTO accounts enforce TOTP multi-factor authentication (AAL2). Any team member can also enroll an authenticator app for stronger session security.
        </p>

        <Link
          href="/admin-security"
          className="inline-flex items-center justify-center rounded-full bg-[#277F53] text-white px-5 py-2.5 text-sm font-semibold hover:bg-[#00563E] transition-colors"
        >
          Manage Authenticator App
        </Link>
      </div>
    </div>
  );
}
