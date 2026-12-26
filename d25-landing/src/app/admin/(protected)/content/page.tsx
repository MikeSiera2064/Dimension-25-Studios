import { getAuthenticatedStaff } from "@/lib/auth";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ServiceCmsRecord, TestimonialRecord } from "@/lib/types";
import ContentManagerClient from "@/components/admin/ContentManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const staff = await getAuthenticatedStaff();
  const supabase = await createSupabaseServerClient();
  if (!staff || !supabase) return null;

  const [{ data: services }, { data: testimonials }] = await Promise.all([
    supabase.from("services_cms").select("*").order("sort_order", { ascending: true }),
    supabase.from("testimonials").select("*").order("sort_order", { ascending: true }),
  ]);

  return (
    <ContentManagerClient
      initialServices={(services ?? []) as ServiceCmsRecord[]}
      initialTestimonials={(testimonials ?? []) as TestimonialRecord[]}
      currentRole={staff.profile.system_role}
    />
  );
}
