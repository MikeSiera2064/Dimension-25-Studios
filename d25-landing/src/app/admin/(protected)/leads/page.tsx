import { getAuthenticatedStaff } from "@/lib/auth";
import { canViewAllLeads } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { LeadRecord, TeamProfile } from "@/lib/types";
import LeadsManagerClient from "@/components/admin/LeadsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const staff = await getAuthenticatedStaff();
  const supabase = await createSupabaseServerClient();
  if (!staff || !supabase) return null;

  let leadsQuery = supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(200);

  if (!canViewAllLeads(staff.profile.system_role)) {
    leadsQuery = leadsQuery.eq("assigned_to", staff.userId);
  }

  const [{ data: leads }, { data: team }] = await Promise.all([
    leadsQuery,
    supabase
      .from("profiles")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true }),
  ]);

  return (
    <LeadsManagerClient
      initialLeads={(leads ?? []) as LeadRecord[]}
      teamMembers={(team ?? []) as TeamProfile[]}
      currentRole={staff.profile.system_role}
    />
  );
}
