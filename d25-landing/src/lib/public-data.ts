import {
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TEAM_ROSTER,
} from "@/lib/defaults";
import { createSupabaseServerClient, isSupabaseServerConfigured } from "./supabase/server";
import {
  ProjectRecord,
  PublicTeamMember,
  ServiceCmsRecord,
  SiteSettingsRecord,
  TestimonialRecord,
} from "./types";

export async function getPublicSiteSettings(): Promise<SiteSettingsRecord> {
  if (!isSupabaseServerConfigured()) {
    return DEFAULT_SITE_SETTINGS;
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return DEFAULT_SITE_SETTINGS;

    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    if (error || !data) return DEFAULT_SITE_SETTINGS;
    return data as SiteSettingsRecord;
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getPublicServices(): Promise<ServiceCmsRecord[]> {
  if (!isSupabaseServerConfigured()) {
    return DEFAULT_SERVICES;
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return DEFAULT_SERVICES;

    const { data, error } = await supabase
      .from("services_cms")
      .select("*")
      .eq("is_enabled", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) return DEFAULT_SERVICES;
    return data as ServiceCmsRecord[];
  } catch {
    return DEFAULT_SERVICES;
  }
}

export async function getPublicServiceBySlug(
  slug: string
): Promise<ServiceCmsRecord | undefined> {
  const normalized =
    slug === "web-development"
      ? "technology"
      : slug === "branding-and-design"
        ? "design"
        : slug === "media-production"
          ? "media"
          : slug;

  const services = await getPublicServices();
  return services.find((s) => s.slug === normalized);
}

export async function getPublicProjects(options?: {
  featuredOnly?: boolean;
}): Promise<ProjectRecord[]> {
  if (!isSupabaseServerConfigured()) {
    return [];
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];

    let query = supabase
      .from("projects")
      .select("*")
      .eq("publication_status", "published")
      .eq("rights_confirmed", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (options?.featuredOnly) {
      query = query.eq("featured", true).limit(6);
    }

    const { data, error } = await query;
    if (error || !data) return [];
    return data as ProjectRecord[];
  } catch {
    return [];
  }
}

export async function getPublicProjectBySlug(
  slug: string
): Promise<ProjectRecord | null> {
  if (!isSupabaseServerConfigured()) {
    return null;
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return null;

    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("slug", slug)
      .eq("publication_status", "published")
      .eq("rights_confirmed", true)
      .maybeSingle();

    if (error || !data) return null;
    return data as ProjectRecord;
  } catch {
    return null;
  }
}

export async function getPublicTestimonials(): Promise<TestimonialRecord[]> {
  if (!isSupabaseServerConfigured()) {
    return [];
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("testimonials")
      .select("*")
      .eq("is_approved", true)
      .eq("is_published", true)
      .order("sort_order", { ascending: true });

    if (error || !data) return [];
    return data as TestimonialRecord[];
  } catch {
    return [];
  }
}

export async function getPublicTeam(): Promise<PublicTeamMember[]> {
  if (!isSupabaseServerConfigured()) {
    return DEFAULT_TEAM_ROSTER;
  }

  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return DEFAULT_TEAM_ROSTER;

    const { data, error } = await supabase
      .from("public_team_members")
      .select("*")
      .order("display_order", { ascending: true });

    if (error || !data || data.length === 0) return DEFAULT_TEAM_ROSTER;
    return data as PublicTeamMember[];
  } catch {
    return DEFAULT_TEAM_ROSTER;
  }
}
