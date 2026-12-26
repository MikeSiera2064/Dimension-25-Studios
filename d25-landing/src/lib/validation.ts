import { z } from "zod";
import {
  CLIENT_STATUSES,
  LEAD_STATUSES,
  OPS_PROJECT_STATUSES,
} from "./types";

const optionalTrimmed = (max = 200) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v && v.length > 0 ? v : null));

export const publicInquirySchema = z
  .object({
    full_name: z.string().trim().min(2, "Please enter your name.").max(120),
    company: optionalTrimmed(150),
    email: z
      .string()
      .trim()
      .email("Please enter a valid email address.")
      .max(160)
      .optional()
      .or(z.literal("")),
    phone: z
      .string()
      .trim()
      .min(7, "Please enter a valid phone number.")
      .max(30)
      .optional()
      .or(z.literal("")),
    location: optionalTrimmed(120),
    services_interested: z.array(z.string().trim().max(60)).max(6).default([]),
    industry: optionalTrimmed(100),
    website_url: z
      .string()
      .trim()
      .max(300)
      .optional()
      .or(z.literal("")),
    project_description: z
      .string()
      .trim()
      .min(10, "Please share at least a brief overview of your project.")
      .max(3000),
    budget_range: optionalTrimmed(80),
    timeline: optionalTrimmed(80),
    contact_preference: z
      .enum(["email", "phone", "whatsapp"])
      .optional()
      .nullable(),
    source_type: z
      .enum(["contact_form", "start_project_form"])
      .default("contact_form"),
    source_page: optionalTrimmed(200),
    utm_source: optionalTrimmed(120),
    utm_medium: optionalTrimmed(120),
    utm_campaign: optionalTrimmed(120),
    privacy_accepted: z.boolean().refine((v) => v === true, {
      message: "Please confirm the privacy acknowledgment to submit.",
    }),
    _gotcha: z.string().max(200).optional(),
  })
  .refine(
    (data) => Boolean(data.email?.trim() || data.phone?.trim()),
    {
      message: "Please provide at least an email address or a phone number.",
      path: ["email"],
    }
  );

export const manualLeadSchema = z
  .object({
    full_name: z.string().trim().min(2).max(120),
    company: optionalTrimmed(150),
    email: z.string().trim().email().max(160).optional().or(z.literal("")),
    phone: z.string().trim().min(7).max(30).optional().or(z.literal("")),
    location: optionalTrimmed(120),
    services_interested: z.array(z.string().trim().max(60)).default([]),
    industry: optionalTrimmed(100),
    website_url: optionalTrimmed(300),
    project_description: z.string().trim().min(3).max(3000),
    budget_range: optionalTrimmed(80),
    estimated_value: z.coerce.number().min(0).max(100000000).optional(),
    timeline: optionalTrimmed(80),
    contact_preference: z.enum(["email", "phone", "whatsapp"]).optional().nullable(),
    status: z.enum(LEAD_STATUSES as [string, ...string[]]).default("New"),
    assigned_to: z.string().uuid().optional().nullable(),
    notes: optionalTrimmed(3000),
  })
  .refine((data) => Boolean(data.email?.trim() || data.phone?.trim()), {
    message: "Email or phone is required.",
    path: ["email"],
  });

export const leadPatchSchema = z.object({
  status: z.enum(LEAD_STATUSES as [string, ...string[]]).optional(),
  assigned_to: z.string().uuid().nullable().optional(),
  next_follow_up_at: z.string().nullable().optional(),
  last_contacted_at: z.string().nullable().optional(),
  notes: z.string().max(4000).nullable().optional(),
  location: z.string().max(120).nullable().optional(),
  industry: z.string().max(100).nullable().optional(),
  budget_range: z.string().max(80).nullable().optional(),
  estimated_value: z.coerce.number().min(0).max(100000000).optional(),
  timeline: z.string().max(80).nullable().optional(),
  activity_note: z.string().trim().max(2000).optional(),
  activity_type: z
    .enum(["note", "status_change", "call", "email", "meeting"])
    .optional(),
});

export const clientCreateSchema = z.object({
  contact_name: z.string().trim().min(2, "Contact name is required").max(160),
  company_name: optionalTrimmed(160),
  email: z.string().trim().email().max(160).optional().or(z.literal("")),
  phone: z.string().trim().min(6).max(40).optional().or(z.literal("")),
  location: optionalTrimmed(120),
  industry: optionalTrimmed(120),
  services_acquired: z.array(z.string().trim().max(60)).default([]),
  acquisition_source: z
    .enum(["lead_conversion", "manual", "referral", "outreach", "inbound"])
    .default("manual"),
  relationship_manager: z.string().uuid().nullable().optional(),
  assigned_team: z.array(z.string().uuid()).default([]),
  status: z.enum(CLIENT_STATUSES as [string, ...string[]]).default("Onboarding"),
  notes: optionalTrimmed(3000),
});

export const opsProjectCreateSchema = z.object({
  client_id: z.string().uuid(),
  title: z.string().trim().min(2).max(180),
  department: z.enum(["Technology", "Design", "Media"]),
  status: z.enum(OPS_PROJECT_STATUSES as [string, ...string[]]).default("Planned"),
  project_value: z.coerce.number().min(0).max(100000000).default(0),
  revisions_used: z.coerce.number().int().min(0).max(100).default(0),
  max_revisions: z.coerce.number().int().min(1).max(20).default(3),
  start_date: optionalTrimmed(30),
  deadline: optionalTrimmed(30),
  assigned_team: z.array(z.string().uuid()).default([]),
  deliverables: z.array(z.string().trim().max(200)).default([]),
  notes: optionalTrimmed(3000),
});

export const clientPaymentCreateSchema = z.object({
  client_id: z.string().uuid(),
  project_id: z.string().uuid().nullable().optional(),
  amount: z.coerce.number().positive("Amount must be greater than 0").max(100000000),
  payment_type: z.enum(["advance_50", "milestone", "final", "other"]).default("advance_50"),
  status: z.enum(["received", "pending"]).default("received"),
  paid_at: optionalTrimmed(40),
  due_date: optionalTrimmed(40),
  reference_note: optionalTrimmed(300),
});

export const opsTaskCreateSchema = z.object({
  client_id: z.string().uuid().nullable().optional(),
  project_id: z.string().uuid().nullable().optional(),
  title: z.string().trim().min(2).max(200),
  department: z
    .enum(["Technology", "Design", "Media", "Marketing", "Sales", "General"])
    .default("General"),
  task_type: z
    .enum(["task", "meeting", "shoot", "content", "follow_up"])
    .default("task"),
  priority: z.enum(["Low", "Medium", "High", "Urgent"]).default("Medium"),
  status: z.enum(["Todo", "In Progress", "Review", "Done"]).default("Todo"),
  assigned_to: z.string().uuid().nullable().optional(),
  due_at: optionalTrimmed(50),
  notes: optionalTrimmed(2000),
});

export const teamMemberCreateSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(8, "Password must be at least 8 characters").max(120),
  full_name: z.string().trim().min(2).max(120),
  role_title: z.string().trim().min(2).max(120),
  system_role: z.enum([
    "cto_admin",
    "ceo_oversight",
    "sales",
    "marketing",
    "cinematography",
  ]),
  show_on_website: z.boolean().default(true),
  module_permissions: z.record(z.string(), z.any()).optional(),
});

export const projectUpsertSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Slug must contain only lowercase letters, numbers, and hyphens."),
  client_name: optionalTrimmed(160),
  show_client_name: z.boolean().default(false),
  industry: optionalTrimmed(100),
  year: optionalTrimmed(20),
  divisions: z.array(z.string().trim().max(40)).default([]),
  services: z.array(z.string().trim().max(80)).default([]),
  publication_status: z.enum(["draft", "published", "archived"]).default("draft"),
  project_status: z.enum(["ongoing", "completed", "concept", "prototype"]).default("completed"),
  summary: z.string().trim().min(10).max(600),
  challenge: optionalTrimmed(2500),
  approach: optionalTrimmed(2500),
  deliverables: z.array(z.string().trim().max(160)).default([]),
  results: z.array(z.string().trim().max(240)).default([]),
  cover_url: optionalTrimmed(500),
  cover_alt: optionalTrimmed(240),
  video_url: optionalTrimmed(500),
  live_url: optionalTrimmed(500),
  rights_confirmed: z.boolean().default(false),
  featured: z.boolean().default(false),
  sort_order: z.number().int().min(0).max(9999).default(0),
  seo_title: optionalTrimmed(160),
  seo_description: optionalTrimmed(320),
});

export const siteSettingsUpdateSchema = z.object({
  studio_name: z.string().trim().min(2).max(160),
  tagline: z.string().trim().min(2).max(200),
  email: optionalTrimmed(160),
  phone: optionalTrimmed(40),
  whatsapp: optionalTrimmed(160),
  locations: z.array(z.string().trim().max(80)).max(12).default(["Nashik", "Mumbai", "Pune"]),
  social_links: z
    .object({
      instagram: z.string().trim().max(300).optional(),
      linkedin: z.string().trim().max(300).optional(),
      x: z.string().trim().max(300).optional(),
      youtube: z.string().trim().max(300).optional(),
    })
    .default({}),
  hero_mode: z.enum(["brand_3d", "showreel", "collage"]).default("brand_3d"),
  hero_eyebrow: z.string().trim().max(120),
  hero_headline: z.string().trim().min(2).max(160),
  hero_description: z.string().trim().min(2).max(400),
  show_testimonials: z.boolean().default(false),
  show_industries: z.boolean().default(true),
  seo_title: optionalTrimmed(160),
  seo_description: optionalTrimmed(320),
});
