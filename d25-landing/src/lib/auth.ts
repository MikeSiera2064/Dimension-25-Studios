import { createSupabaseServerClient, isSupabaseServerConfigured } from "./supabase/server";
import { createSupabaseAdminClient } from "./supabase/admin";
import { TeamProfile } from "./types";

export interface AuthenticatedStaffContext {
  userId: string;
  email: string;
  profile: TeamProfile;
  aal: "aal1" | "aal2" | null;
  hasVerifiedMfaFactor: boolean;
  requiresMfaChallenge: boolean;
  requiresMfaEnrollment: boolean;
}

export async function getAuthenticatedStaff(): Promise<AuthenticatedStaffContext | null> {
  if (!isSupabaseServerConfigured()) {
    return null;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError || !profile || !profile.is_active) {
    return null;
  }

  const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const { data: factorsData } = await supabase.auth.mfa.listFactors();

  const verifiedTotpFactors = (factorsData?.totp ?? []).filter(
    (factor) => factor.status === "verified"
  );
  const hasVerifiedMfaFactor = verifiedTotpFactors.length > 0;
  const currentLevel = (aalData?.currentLevel as "aal1" | "aal2" | null) ?? "aal1";

  const isCto = profile.system_role === "cto_admin";
  const requiresMfaEnrollment = isCto && !hasVerifiedMfaFactor;
  const requiresMfaChallenge = isCto && hasVerifiedMfaFactor && currentLevel !== "aal2";

  return {
    userId: user.id,
    email: user.email ?? profile.email,
    profile: profile as TeamProfile,
    aal: currentLevel,
    hasVerifiedMfaFactor,
    requiresMfaChallenge,
    requiresMfaEnrollment,
  };
}

export async function writeAuditLog(params: {
  actorId: string;
  actorEmail: string;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  const admin = createSupabaseAdminClient();
  if (!admin) return;

  await admin.from("audit_logs").insert({
    actor_id: params.actorId,
    actor_email: params.actorEmail,
    action: params.action,
    resource_type: params.resourceType,
    resource_id: params.resourceId ?? null,
    metadata: params.metadata ?? {},
  });
}
