import { redirect } from "next/navigation";
import { getAuthenticatedStaff } from "@/lib/auth";
import { hasModulePermission } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  ClientPaymentRecord,
  ClientRecord,
  LeadRecord,
  OperationsProjectRecord,
  OperationsTaskRecord,
  TeamProfile,
} from "@/lib/types";
import DashboardOverviewClient from "@/components/admin/DashboardOverviewClient";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const staff = await getAuthenticatedStaff();
  const supabase = await createSupabaseServerClient();
  if (!staff || !supabase) return null;

  if (!hasModulePermission(staff.profile, "analytics", "view")) {
    redirect("/admin");
  }

  const [
    { data: leads },
    { data: clients },
    { data: projects },
    { data: payments },
    { data: tasks },
    { data: team },
  ] = await Promise.all([
    supabase.from("leads").select("*"),
    supabase.from("clients").select("*"),
    supabase.from("operations_projects").select("*"),
    supabase.from("client_payments").select("*"),
    supabase.from("operations_tasks").select("*"),
    supabase.from("profiles").select("*").eq("is_active", true).order("display_order", { ascending: true }),
  ]);

  return (
    <DashboardOverviewClient
      userName={staff.profile.full_name}
      leads={(leads ?? []) as LeadRecord[]}
      clients={(clients ?? []) as ClientRecord[]}
      projects={(projects ?? []) as OperationsProjectRecord[]}
      payments={(payments ?? []) as ClientPaymentRecord[]}
      tasks={(tasks ?? []) as OperationsTaskRecord[]}
      team={(team ?? []) as TeamProfile[]}
      mode="analytics"
    />
  );
}
