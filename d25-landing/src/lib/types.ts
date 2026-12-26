export type SystemRole =
  | "cto_admin"
  | "ceo_oversight"
  | "sales"
  | "marketing"
  | "cinematography";

export type AdminModule =
  | "dashboard"
  | "crm"
  | "clients"
  | "operations"
  | "analytics"
  | "website"
  | "administration";

export type PermissionAction = "view" | "create" | "edit" | "delete";

export interface ModulePermissionSet {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

export type ModulePermissionsMap = Partial<Record<AdminModule, Partial<ModulePermissionSet>>>;

export type LeadStatus =
  | "New"
  | "Contacted"
  | "Discovery"
  | "Proposal Sent"
  | "Won"
  | "Lost"
  | "On Hold"
  | "Not Qualified";

export const LEAD_STATUSES: LeadStatus[] = [
  "New",
  "Contacted",
  "Discovery",
  "Proposal Sent",
  "Won",
  "Lost",
  "On Hold",
  "Not Qualified",
];

export type ClientStatus =
  | "Onboarding"
  | "Active"
  | "Paused"
  | "Completed"
  | "Exiting"
  | "Archived";

export const CLIENT_STATUSES: ClientStatus[] = [
  "Onboarding",
  "Active",
  "Paused",
  "Completed",
  "Exiting",
  "Archived",
];

export type OpsProjectStatus =
  | "Planned"
  | "In Progress"
  | "In Review"
  | "Completed"
  | "On Hold";

export const OPS_PROJECT_STATUSES: OpsProjectStatus[] = [
  "Planned",
  "In Progress",
  "In Review",
  "Completed",
  "On Hold",
];

export type DivisionName = "Technology" | "Design" | "Media";

export type PublicationStatus = "draft" | "published" | "archived";
export type ProjectStatus = "ongoing" | "completed" | "concept" | "prototype";

export interface TeamProfile {
  id: string;
  email: string;
  full_name: string;
  role_title: string;
  system_role: SystemRole;
  avatar_url: string | null;
  is_active: boolean;
  show_on_website: boolean;
  display_order: number;
  module_permissions?: ModulePermissionsMap;
}

export interface PublicTeamMember {
  id: string;
  full_name: string;
  role_title: string;
  avatar_url: string | null;
  display_order: number;
}

export interface LeadRecord {
  id: string;
  lead_code: string;
  full_name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  services_interested: string[];
  industry: string | null;
  website_url: string | null;
  project_description: string;
  budget_range: string | null;
  estimated_value?: number;
  timeline: string | null;
  contact_preference: "email" | "phone" | "whatsapp" | null;
  source_type: "contact_form" | "start_project_form" | "manual" | "csv_import";
  source_page: string | null;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  status: LeadStatus;
  assigned_to: string | null;
  next_follow_up_at: string | null;
  last_contacted_at: string | null;
  notes: string | null;
  notification_status: "pending" | "sent" | "failed" | "skipped";
  notification_error: string | null;
  created_at: string;
  updated_at: string;
}

export interface LeadActivity {
  id: string;
  lead_id: string;
  author_id: string | null;
  activity_type: "note" | "status_change" | "call" | "email" | "meeting" | "notification_retry";
  content: string;
  created_at: string;
}

export interface ClientSwot {
  strengths: string;
  weaknesses: string;
  opportunities: string;
  threats: string;
  doc_notes: string;
}

export interface ClientSopItem {
  id: string;
  section:
    | "A. Client Acquisition"
    | "B. Client Analysis"
    | "C. Client Onboarding"
    | "D. Client Management & Execution"
    | "E. Client Policies";
  label: string;
  completed: boolean;
  scheduled_date: string | null;
  reminder_date: string | null;
  notes: string;
  completed_at: string | null;
}

export interface ClientDocument {
  id: string;
  name: string;
  url: string;
  uploaded_at: string;
}

export interface ClientRecord {
  id: string;
  client_code: string;
  lead_id: string | null;
  contact_name: string;
  company_name: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  industry: string | null;
  services_acquired: string[];
  acquisition_source: "lead_conversion" | "manual" | "referral" | "outreach" | "inbound";
  relationship_manager: string | null;
  assigned_team: string[];
  status: ClientStatus;
  swot: ClientSwot;
  sop_checklist: ClientSopItem[];
  documents: ClientDocument[];
  notes: string | null;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClientCommunicationRecord {
  id: string;
  client_id: string;
  author_id: string | null;
  entry_type:
    | "note"
    | "call"
    | "two_day_call"
    | "meeting"
    | "internal_meeting"
    | "email"
    | "shoot";
  summary: string;
  scheduled_at: string | null;
  created_at: string;
}

export interface OperationsProjectRecord {
  id: string;
  client_id: string;
  title: string;
  department: DivisionName;
  status: OpsProjectStatus;
  project_value: number;
  revisions_used: number;
  max_revisions: number;
  start_date: string | null;
  deadline: string | null;
  completed_at: string | null;
  assigned_team: string[];
  deliverables: string[];
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ClientPaymentRecord {
  id: string;
  client_id: string;
  project_id: string | null;
  amount: number;
  payment_type: "advance_50" | "milestone" | "final" | "other";
  status: "received" | "pending";
  paid_at: string | null;
  due_date: string | null;
  reference_note: string | null;
  created_at: string;
}

export interface OperationsTaskRecord {
  id: string;
  client_id: string | null;
  project_id: string | null;
  title: string;
  department: "Technology" | "Design" | "Media" | "Marketing" | "Sales" | "General";
  task_type: "task" | "meeting" | "shoot" | "content" | "follow_up";
  priority: "Low" | "Medium" | "High" | "Urgent";
  status: "Todo" | "In Progress" | "Review" | "Done";
  assigned_to: string | null;
  due_at: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ProjectRecord {
  id: string;
  title: string;
  slug: string;
  client_name: string | null;
  show_client_name: boolean;
  industry: string | null;
  year: string | null;
  divisions: string[];
  services: string[];
  publication_status: PublicationStatus;
  project_status: ProjectStatus;
  summary: string;
  challenge: string | null;
  approach: string | null;
  deliverables: string[];
  results: string[];
  cover_url: string | null;
  cover_alt: string | null;
  gallery: Array<{ url: string; alt?: string; caption?: string }>;
  video_url: string | null;
  live_url: string | null;
  credits: Array<{ name: string; role: string }>;
  rights_confirmed: boolean;
  featured: boolean;
  sort_order: number;
  seo_title: string | null;
  seo_description: string | null;
  social_image_url: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface TestimonialRecord {
  id: string;
  quote: string;
  author_name: string;
  author_role: string | null;
  company_name: string | null;
  company_logo_url: string | null;
  project_id: string | null;
  is_approved: boolean;
  is_published: boolean;
  sort_order: number;
}

export interface ServiceOffering {
  title: string;
  deliverables: string;
}

export interface ServiceFaq {
  q: string;
  a: string;
}

export interface ServiceCmsRecord {
  id: string;
  slug: string;
  title: string;
  positioning: string;
  short_description: string;
  full_description: string;
  offerings: ServiceOffering[];
  faqs: ServiceFaq[];
  is_enabled: boolean;
  sort_order: number;
}

export interface SiteSettingsRecord {
  id: string;
  studio_name: string;
  tagline: string;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  locations: string[];
  social_links: {
    instagram?: string;
    linkedin?: string;
    x?: string;
    youtube?: string;
  };
  hero_mode: "brand_3d" | "showreel" | "collage";
  hero_eyebrow: string;
  hero_headline: string;
  hero_description: string;
  show_testimonials: boolean;
  show_industries: boolean;
  seo_title: string | null;
  seo_description: string | null;
}

export interface SubmissionLogRecord {
  id: string;
  endpoint: string;
  source_type: string | null;
  status: "success" | "validation_error" | "rate_limited" | "spam_blocked" | "server_error";
  ip_hash: string | null;
  error_message: string | null;
  lead_id: string | null;
  created_at: string;
}

export interface AuditLogRecord {
  id: string;
  actor_id: string | null;
  actor_email: string | null;
  action: string;
  resource_type: string;
  resource_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}
