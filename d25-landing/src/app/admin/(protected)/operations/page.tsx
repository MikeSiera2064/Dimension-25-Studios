import { redirect } from "next/navigation";
import { getAuthenticatedStaff } from "@/lib/auth";
import { hasModulePermission } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  ClientRecord,
  OperationsProjectRecord,
  OperationsTaskRecord,
  TeamProfile,
} from "@/lib/types";
import OperationsManagerClient from "@/components/admin/OperationsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminOperationsPage() {
  const staff = await getAuthenticatedStaff();
  const supabase = await createSupabaseServerClient();
  if (!staff || !supabase) return null;

  if (!hasModulePermission(staff.profile, "operations", "view")) {
    redirect("/admin");
  }

  const [{ data: projects }, { data: tasks }, { data: clients }, { data: team }] =
    await Promise.all([
      supabase.from("operations_projects").select("*").order("created_at", { ascending: false }),
      supabase.from("operations_tasks").select("*").order("due_at", { ascending: true }),
      supabase.from("clients").select("*").order("created_at", { ascending: false }),
      supabase.from("profiles").select("*").eq("is_active", true).order("display_order", { ascending: true }),
    ]);

  return (
    <OperationsManagerClient
      initialProjects={(projects ?? []) as OperationsProjectRecord[]}
      initialTasks={(tasks ?? []) as OperationsTaskRecord[]}
      clients={(clients ?? []) as ClientRecord[]}
      teamMembers={(team ?? []) as TeamProfile[]}
      canCreate={hasModulePermission(staff.profile, "operations", "create")}
      canEdit={hasModulePermission(staff.profile, "operations", "edit")}
    />
  );
}
