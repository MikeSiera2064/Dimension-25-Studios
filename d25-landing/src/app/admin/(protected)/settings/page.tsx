import { redirect } from "next/navigation";
import { getAuthenticatedStaff } from "@/lib/auth";
import { isCtoAdmin } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { DEFAULT_SITE_SETTINGS } from "@/lib/defaults";
import {
  AuditLogRecord,
  SiteSettingsRecord,
  SubmissionLogRecord,
  TeamProfile,
} from "@/lib/types";
import SettingsTeamMonitoringClient from "@/components/admin/SettingsTeamMonitoringClient";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const staff = await getAuthenticatedStaff();
  const supabase = await createSupabaseServerClient();
  if (!staff || !supabase) return null;

  if (!isCtoAdmin(staff.profile.system_role)) {
    redirect("/admin");
  }

  const [
    { data: settings },
    { data: team },
    { data: submissionLogs },
    { data: auditLogs },
  ] = await Promise.all([
    supabase.from("site_settings").select("*").eq("id", "default").maybeSingle(),
    supabase.from("profiles").select("*").order("display_order", { ascending: true }),
    supabase
      .from("submission_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  return (
    <SettingsTeamMonitoringClient
      initialSettings={(settings as SiteSettingsRecord) ?? DEFAULT_SITE_SETTINGS}
      initialTeam={(team ?? []) as TeamProfile[]}
      submissionLogs={(submissionLogs ?? []) as SubmissionLogRecord[]}
      auditLogs={(auditLogs ?? []) as AuditLogRecord[]}
    />
  );
}
