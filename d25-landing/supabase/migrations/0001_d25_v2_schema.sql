-- D25 Website V2 & Admin CRM Schema (Supabase / PostgreSQL)
-- Run this migration in your Supabase SQL Editor or via Supabase CLI.

create extension if not exists pgcrypto;

-- 1. Team Profiles & RBAC
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null,
  role_title text not null,
  system_role text not null check (
    system_role in ('cto_admin', 'ceo_oversight', 'sales', 'marketing', 'cinematography')
  ),
  avatar_url text,
  is_active boolean not null default true,
  show_on_website boolean not null default true,
  display_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Public-safe projection for the Studio/About page (excludes internal emails and system roles)
create or replace view public.public_team_members as
select
  id,
  full_name,
  role_title,
  avatar_url,
  display_order
from public.profiles
where is_active = true
  and show_on_website = true
order by display_order asc, full_name asc;

-- 2. Leads & Inquiries (CRM)
create sequence if not exists public.lead_code_seq start 1001;

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  lead_code text unique not null default ('D25-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.lead_code_seq')::text, 4, '0')),
  full_name text not null,
  company text,
  email text,
  phone text,
  location text,
  services_interested text[] not null default '{}',
  industry text,
  website_url text,
  project_description text not null,
  budget_range text,
  timeline text,
  contact_preference text check (contact_preference in ('email', 'phone', 'whatsapp') or contact_preference is null),
  source_type text not null default 'contact_form' check (
    source_type in ('contact_form', 'start_project_form', 'manual', 'csv_import')
  ),
  source_page text,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  status text not null default 'New' check (
    status in ('New', 'Contacted', 'Discovery', 'Proposal Sent', 'Won', 'Lost', 'On Hold', 'Not Qualified')
  ),
  assigned_to uuid references public.profiles(id) on delete set null,
  next_follow_up_at timestamptz,
  last_contacted_at timestamptz,
  notes text,
  notification_status text not null default 'pending' check (
    notification_status in ('pending', 'sent', 'failed', 'skipped')
  ),
  notification_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint leads_contact_method_required check (
    coalesce(nullif(trim(email), ''), nullif(trim(phone), '')) is not null
  )
);

create index if not exists idx_leads_status on public.leads(status);
create index if not exists idx_leads_assigned_to on public.leads(assigned_to);
create index if not exists idx_leads_created_at on public.leads(created_at desc);

-- 3. Lead Activity & Communication History
create table if not exists public.lead_activities (
  id uuid primary key default gen_random_uuid(),
  lead_id uuid not null references public.leads(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  activity_type text not null default 'note' check (
    activity_type in ('note', 'status_change', 'call', 'email', 'meeting', 'notification_retry')
  ),
  content text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_lead_activities_lead_id on public.lead_activities(lead_id, created_at desc);

-- 4. Portfolio & Case Studies (CMS)
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  client_name text,
  show_client_name boolean not null default false,
  industry text,
  year text,
  divisions text[] not null default '{}',
  services text[] not null default '{}',
  publication_status text not null default 'draft' check (
    publication_status in ('draft', 'published', 'archived')
  ),
  project_status text not null default 'completed' check (
    project_status in ('ongoing', 'completed', 'concept', 'prototype')
  ),
  summary text not null,
  challenge text,
  approach text,
  deliverables text[] not null default '{}',
  results text[] not null default '{}',
  cover_url text,
  cover_alt text,
  gallery jsonb not null default '[]'::jsonb,
  video_url text,
  live_url text,
  credits jsonb not null default '[]'::jsonb,
  rights_confirmed boolean not null default false,
  featured boolean not null default false,
  sort_order integer not null default 0,
  seo_title text,
  seo_description text,
  social_image_url text,
  published_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_pub on public.projects(publication_status, rights_confirmed, sort_order);

-- 5. Verified Testimonials
create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  quote text not null,
  author_name text not null,
  author_role text,
  company_name text,
  company_logo_url text,
  project_id uuid references public.projects(id) on delete set null,
  is_approved boolean not null default false,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Services CMS
create table if not exists public.services_cms (
  id text primary key,
  slug text unique not null,
  title text not null,
  positioning text not null,
  short_description text not null,
  full_description text not null,
  offerings jsonb not null default '[]'::jsonb,
  faqs jsonb not null default '[]'::jsonb,
  is_enabled boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 7. Website Settings (Single source of truth)
create table if not exists public.site_settings (
  id text primary key default 'default',
  studio_name text not null default 'D25 — Dimension TwentyFive Studios',
  tagline text not null default 'Creativity meets engineering.',
  email text,
  phone text,
  whatsapp text,
  locations text[] not null default array['Nashik', 'Mumbai', 'Pune'],
  social_links jsonb not null default '{}'::jsonb,
  hero_mode text not null default 'brand_3d' check (hero_mode in ('brand_3d', 'showreel', 'collage')),
  hero_eyebrow text not null default 'Independent Creative Technology Studio',
  hero_headline text not null default 'Creativity meets engineering.',
  hero_description text not null default 'We build brands, digital products and visual experiences for ambitious businesses.',
  show_testimonials boolean not null default false,
  show_industries boolean not null default true,
  seo_title text,
  seo_description text,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- 8. Form Health & Submission Logs (CTO Monitoring)
create table if not exists public.submission_logs (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null,
  source_type text,
  status text not null check (
    status in ('success', 'validation_error', 'rate_limited', 'spam_blocked', 'server_error')
  ),
  ip_hash text,
  error_message text,
  lead_id uuid references public.leads(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_submission_logs_created_at on public.submission_logs(created_at desc);

-- 9. Administrative Audit Logs (CTO Only)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_email text,
  action text not null,
  resource_type text not null,
  resource_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_created_at on public.audit_logs(created_at desc);

-- Automatic updated_at trigger
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_leads_updated on public.leads;
create trigger trg_leads_updated before update on public.leads
for each row execute function public.set_updated_at();

drop trigger if exists trg_projects_updated on public.projects;
create trigger trg_projects_updated before update on public.projects
for each row execute function public.set_updated_at();

drop trigger if exists trg_testimonials_updated on public.testimonials;
create trigger trg_testimonials_updated before update on public.testimonials
for each row execute function public.set_updated_at();

drop trigger if exists trg_services_cms_updated on public.services_cms;
create trigger trg_services_cms_updated before update on public.services_cms
for each row execute function public.set_updated_at();

drop trigger if exists trg_site_settings_updated on public.site_settings;
create trigger trg_site_settings_updated before update on public.site_settings
for each row execute function public.set_updated_at();

-- Helper RBAC Functions for RLS
create or replace function public.current_staff_role()
returns text
language sql
stable
security definer
set search_path = public
as $$
  select system_role
  from public.profiles
  where id = auth.uid()
    and is_active = true
  limit 1;
$$;

create or replace function public.is_active_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and is_active = true
  );
$$;

create or replace function public.is_cto_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.current_staff_role() = 'cto_admin';
$$;

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.leads enable row level security;
alter table public.lead_activities enable row level security;
alter table public.projects enable row level security;
alter table public.testimonials enable row level security;
alter table public.services_cms enable row level security;
alter table public.site_settings enable row level security;
alter table public.submission_logs enable row level security;
alter table public.audit_logs enable row level security;

-- Explicit schema, table, and sequence privileges (RLS enforces row-level access)
grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;
grant all on all sequences in schema public to service_role;

grant select on public.public_team_members, public.projects, public.testimonials, public.services_cms, public.site_settings to anon;
grant select, insert, update, delete on public.profiles, public.leads, public.lead_activities, public.projects, public.testimonials, public.services_cms, public.site_settings, public.submission_logs, public.audit_logs to authenticated;
grant select on public.public_team_members to authenticated;
grant usage, select on sequence public.lead_code_seq to authenticated, service_role;

-- Profiles RLS: active staff can view team; only CTO can insert/update/delete profiles
create policy "staff_read_profiles" on public.profiles
for select to authenticated
using (public.is_active_staff());

create policy "cto_manage_profiles" on public.profiles
for all to authenticated
using (public.is_cto_admin())
with check (public.is_cto_admin());

-- Leads RLS: CTO/CEO/Sales can access all leads; Marketing/Cinematography see assigned leads
create policy "staff_read_leads" on public.leads
for select to authenticated
using (
  public.current_staff_role() in ('cto_admin', 'ceo_oversight', 'sales')
  or assigned_to = auth.uid()
);

create policy "staff_insert_leads" on public.leads
for insert to authenticated
with check (public.current_staff_role() in ('cto_admin', 'ceo_oversight', 'sales'));

create policy "staff_update_leads" on public.leads
for update to authenticated
using (
  public.current_staff_role() in ('cto_admin', 'ceo_oversight', 'sales')
  or assigned_to = auth.uid()
)
with check (
  public.current_staff_role() in ('cto_admin', 'ceo_oversight', 'sales')
  or assigned_to = auth.uid()
);

create policy "cto_delete_leads" on public.leads
for delete to authenticated
using (public.is_cto_admin());

-- Lead Activities RLS
create policy "staff_read_lead_activities" on public.lead_activities
for select to authenticated
using (
  exists (
    select 1 from public.leads l
    where l.id = lead_id
      and (
        public.current_staff_role() in ('cto_admin', 'ceo_oversight', 'sales')
        or l.assigned_to = auth.uid()
      )
  )
);

create policy "staff_insert_lead_activities" on public.lead_activities
for insert to authenticated
with check (public.is_active_staff());

-- Projects RLS: public reads only published & rights-confirmed; staff reads all; CTO/CEO/Marketing/Cinematography manage
create policy "public_read_published_projects" on public.projects
for select to anon
using (publication_status = 'published' and rights_confirmed = true);

create policy "staff_read_all_projects" on public.projects
for select to authenticated
using (public.is_active_staff());

create policy "staff_manage_projects" on public.projects
for all to authenticated
using (public.current_staff_role() in ('cto_admin', 'ceo_oversight', 'marketing', 'cinematography'))
with check (public.current_staff_role() in ('cto_admin', 'ceo_oversight', 'marketing', 'cinematography'));

-- Testimonials RLS
create policy "public_read_approved_testimonials" on public.testimonials
for select to anon
using (is_approved = true and is_published = true);

create policy "staff_read_all_testimonials" on public.testimonials
for select to authenticated
using (public.is_active_staff());

create policy "staff_manage_testimonials" on public.testimonials
for all to authenticated
using (public.current_staff_role() in ('cto_admin', 'ceo_oversight', 'marketing'))
with check (public.current_staff_role() in ('cto_admin', 'ceo_oversight', 'marketing'));

-- Services CMS RLS
create policy "public_read_enabled_services" on public.services_cms
for select to anon
using (is_enabled = true);

create policy "staff_read_services" on public.services_cms
for select to authenticated
using (public.is_active_staff());

create policy "cto_ceo_manage_services" on public.services_cms
for all to authenticated
using (public.current_staff_role() in ('cto_admin', 'ceo_oversight'))
with check (public.current_staff_role() in ('cto_admin', 'ceo_oversight'));

-- Site Settings RLS: public reads; ONLY CTO updates
create policy "public_read_site_settings" on public.site_settings
for select to anon
using (true);

create policy "staff_read_site_settings" on public.site_settings
for select to authenticated
using (public.is_active_staff());

create policy "cto_manage_site_settings" on public.site_settings
for all to authenticated
using (public.is_cto_admin())
with check (public.is_cto_admin());

-- Submission & Audit Logs RLS: ONLY CTO reads
create policy "cto_read_submission_logs" on public.submission_logs
for select to authenticated
using (public.is_cto_admin());

create policy "cto_read_audit_logs" on public.audit_logs
for select to authenticated
using (public.is_cto_admin());

-- Seed default site settings
insert into public.site_settings (id, studio_name, tagline, locations, hero_mode, show_testimonials, show_industries)
values (
  'default',
  'D25 — Dimension TwentyFive Studios',
  'Creativity meets engineering.',
  array['Nashik', 'Mumbai', 'Pune'],
  'brand_3d',
  false,
  true
)
on conflict (id) do nothing;

-- Storage bucket for Media Asset Library (Portfolio & Brand Assets)
insert into storage.buckets (id, name, public)
values ('d25-media', 'd25-media', true)
on conflict (id) do nothing;

create policy "public_read_d25_media" on storage.objects
for select to public
using (bucket_id = 'd25-media');

create policy "staff_upload_d25_media" on storage.objects
for insert to authenticated
with check (bucket_id = 'd25-media' and public.is_active_staff());

create policy "cto_delete_d25_media" on storage.objects
for delete to authenticated
using (bucket_id = 'd25-media' and public.is_cto_admin());
