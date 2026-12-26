import { redirect } from "next/navigation";
import { getAuthenticatedStaff } from "@/lib/auth";
import { hasModulePermission } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ClientRecord, TeamProfile } from "@/lib/types";
import ClientsManagerClient from "@/components/admin/ClientsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminClientsPage() {
  const staff = await getAuthenticatedStaff();
  const supabase = await createSupabaseServerClient();
  if (!staff || !supabase) return null;

  if (!hasModulePermission(staff.profile, "clients", "view")) {
    redirect("/admin");
  }

  const [{ data: clients }, { data: team }] = await Promise.all([
    supabase.from("clients").select("*").order("created_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true }),
  ]);

  return (
    <ClientsManagerClient
      initialClients={(clients ?? []) as ClientRecord[]}
      teamMembers={(team ?? []) as TeamProfile[]}
      canCreate={hasModulePermission(staff.profile, "clients", "create")}
      canEdit={hasModulePermission(staff.profile, "clients", "edit")}
      canDelete={hasModulePermission(staff.profile, "clients", "delete")}
    />
  );
}
