import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthenticatedStaff } from "@/lib/auth";
import { hasModulePermission, isCtoAdmin } from "@/lib/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { ArrowRight, Briefcase, Layers, Settings } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AdminWebsiteHubPage() {
  const staff = await getAuthenticatedStaff();
  const supabase = await createSupabaseServerClient();
  if (!staff || !supabase) return null;

  if (!hasModulePermission(staff.profile, "website", "view")) {
    redirect("/admin");
  }

  const [{ data: projects }, { data: services }, { data: testimonials }] =
    await Promise.all([
      supabase.from("projects").select("id, publication_status, rights_confirmed"),
      supabase.from("services_cms").select("id, is_enabled"),
      supabase.from("testimonials").select("id, is_published"),
    ]);

  const publishedProjects = (projects ?? []).filter(
    (p) => p.publication_status === "published" && p.rights_confirmed
  ).length;

  return (
    <div className="space-y-8 max-w-5xl">
      <header>
        <p className="text-xs uppercase tracking-[0.2em] text-[#277F53] font-semibold mb-1">
          Website Management
        </p>
        <h1 className="font-heading text-3xl md:text-4xl font-bold text-[#00563E]">
          Portfolio, Services, Media &amp; Content
        </h1>
        <p className="text-sm text-[#2B5949] mt-1">
          Edit website portfolio case studies, service offerings, and verified testimonials. Public publishing remains restricted to the CTO.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/admin/portfolio"
          className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/50 p-6 flex flex-col justify-between hover:bg-white/75 transition-colors"
        >
          <div>
            <Briefcase className="text-[#277F53] mb-4" size={24} />
            <h2 className="font-heading text-2xl font-bold text-[#00563E] mb-2">
              Portfolio &amp; Case Studies
            </h2>
            <p className="text-xs text-[#2B5949]">
              {(projects ?? []).length} total entries · {publishedProjects} published
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#277F53]">
            Manage Portfolio <ArrowRight size={15} />
          </span>
        </Link>

        <Link
          href="/admin/content"
          className="rounded-2xl border border-[#00563E]/15 bg-[#EFE7D3]/50 p-6 flex flex-col justify-between hover:bg-white/75 transition-colors"
        >
          <div>
            <Layers className="text-[#277F53] mb-4" size={24} />
            <h2 className="font-heading text-2xl font-bold text-[#00563E] mb-2">
              Services &amp; Testimonials
            </h2>
            <p className="text-xs text-[#2B5949]">
              {(services ?? []).length} service divisions · {(testimonials ?? []).length} testimonials
            </p>
          </div>
          <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#277F53]">
            Manage Services &amp; Trust <ArrowRight size={15} />
          </span>
        </Link>

        {isCtoAdmin(staff.profile.system_role) && (
          <Link
            href="/admin/settings"
            className="rounded-2xl border border-[#00563E]/15 bg-[#00563E] text-[#FAF3E3] p-6 flex flex-col justify-between hover:bg-[#004431] transition-colors"
          >
            <div>
              <Settings className="text-[#FAF3E3] mb-4" size={24} />
              <h2 className="font-heading text-2xl font-bold text-white mb-2">
                Website Settings &amp; Publishing
              </h2>
              <p className="text-xs text-[#FAF3E3]/80">
                CTO-only studio contacts, SEO metadata, section toggles &amp; team permissions
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-white">
              Open Administration <ArrowRight size={15} />
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}
