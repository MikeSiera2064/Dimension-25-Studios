import { getAuthenticatedStaff } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ProjectRecord } from "@/lib/types";
import PortfolioManagerClient from "@/components/admin/PortfolioManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminPortfolioPage() {
  const staff = await getAuthenticatedStaff();
  const supabase = await createSupabaseServerClient();
  if (!staff || !supabase) return null;

  const { data: projects } = await supabase
    .from("projects")
    .select("*")
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  return (
    <PortfolioManagerClient
      initialProjects={(projects ?? []) as ProjectRecord[]}
      currentRole={staff.profile.system_role}
    />
  );
}
