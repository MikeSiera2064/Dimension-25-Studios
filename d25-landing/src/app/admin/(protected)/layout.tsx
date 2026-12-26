import { redirect } from "next/navigation";
import { getAuthenticatedStaff } from "@/lib/auth";
import AdminShell from "@/components/admin/AdminShell";
import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminGuardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Note: /admin/login and /admin/security live under this layout if placed here;
  // we handle /admin/login in its own route group or check via separate layout!
  const staff = await getAuthenticatedStaff();
  if (!staff) {
    redirect("/admin/login");
  }

  if (staff.requiresMfaEnrollment || staff.requiresMfaChallenge) {
    return (
      <div className="min-h-screen bg-[#FAF3E3] text-[#00563E] flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-3xl border border-[#00563E]/15 bg-[#EFE7D3]/60 p-8 text-center">
          <div className="w-12 h-12 rounded-full bg-[#277F53]/15 text-[#277F53] flex items-center justify-center mx-auto mb-4">
            <ShieldAlert size={24} />
          </div>
          <h1 className="font-heading text-2xl font-bold mb-2">
            CTO MFA Verification Required
          </h1>
          <p className="text-sm text-[#2B5949] mb-6">
            {staff.requiresMfaEnrollment
              ? "As CTO system administrator, multi-factor authentication (TOTP) must be enrolled before accessing the admin workspace."
              : "Please complete your TOTP verification challenge to unlock CTO administrative access."}
          </p>
          <Link
            href="/admin-security"
            className="inline-flex items-center justify-center rounded-full bg-[#277F53] text-white px-6 py-3 text-sm font-semibold hover:bg-[#00563E] transition-colors"
          >
            Continue to MFA Verification
          </Link>
        </div>
      </div>
    );
  }

  return <AdminShell profile={staff.profile}>{children}</AdminShell>;
}
