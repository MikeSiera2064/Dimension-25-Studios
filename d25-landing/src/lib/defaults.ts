import {
  PublicTeamMember,
  ServiceCmsRecord,
  SiteSettingsRecord,
} from "@/lib/types";

export const DEFAULT_SITE_SETTINGS: SiteSettingsRecord = {
  id: "default",
  studio_name: "D25 — Dimension TwentyFive Studios",
  tagline: "Creativity meets engineering.",
  email: "hello@d25.studio",
  phone: null,
  whatsapp: null,
  locations: ["Nashik", "Mumbai", "Pune"],
  social_links: {},
  hero_mode: "brand_3d",
  hero_eyebrow: "Independent Creative Technology Studio",
  hero_headline: "Creativity meets engineering.",
  hero_description:
    "We build brands, digital products and visual experiences for ambitious businesses.",
  show_testimonials: false,
  show_industries: true,
  seo_title: "D25 | Independent Creative Technology Studio",
  seo_description:
    "Dimension TwentyFive Studios combines technology, design, and media production for ambitious businesses across Nashik, Mumbai, Pune, and beyond.",
};

export const DEFAULT_SERVICES: ServiceCmsRecord[] = [];
export const DEFAULT_TEAM_ROSTER: PublicTeamMember[] = [];
