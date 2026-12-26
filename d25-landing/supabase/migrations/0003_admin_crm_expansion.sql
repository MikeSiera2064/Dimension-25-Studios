-- D25 Admin Panel Expansion Migration
-- Adds module-wise permissions, Clients & SOP, Operations Projects & Tasks, Payments, and Communications.
-- Safe to run after 0001_d25_v2_schema.sql.

-- 1. Extend profiles with module-wise permissions
alter table public.profiles
  add column if not exists module_permissions jsonb not null default '{}'::jsonb;

-- 2. Extend leads with optional estimated pipeline value (separate from confirmed client revenue)
alter table public.leads
  add column if not exists estimated_value numeric(12,2) not null default 0;

-- 3. Dedicated Clients table
create sequence if not exists public.client_code_seq start 2001;

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  client_code text unique not null default ('D25-CL-' || lpad(nextval('public.client_code_seq')::text, 4, '0')),
  lead_id uuid unique references public.leads(id) on delete set null,
  contact_name text not null,
  company_name text,
  email text,
  phone text,
  location text,
  industry text,
  services_acquired text[] not null default '{}',
  acquisition_source text not null default 'manual' check (
    acquisition_source in ('lead_conversion', 'manual', 'referral', 'outreach', 'inbound')
  ),
  relationship_manager uuid references public.profiles(id) on delete set null,
  assigned_team uuid[] not null default '{}',
  status text not null default 'Onboarding' check (
    status in ('Onboarding', 'Active', 'Paused', 'Completed', 'Exiting', 'Archived')
  ),
  swot jsonb not null default '{"strengths":"","weaknesses":"","opportunities":"","threats":"","doc_notes":""}'::jsonb,
  sop_checklist jsonb not null default '[]'::jsonb,
  documents jsonb not null default '[]'::jsonb,
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_clients_status on public.clients(status);
create index if not exists idx_clients_rm on public.clients(relationship_manager);

-- 4. Client Communications & Meeting History
create table if not exists public.client_communications (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  entry_type text not null default 'note' check (
    entry_type in ('note', 'call', 'two_day_call', 'meeting', 'internal_meeting', 'email', 'shoot')
  ),
  summary text not null,
  scheduled_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists idx_client_comms_client on public.client_communications(client_id, created_at desc);

-- 5. Operations Projects (linked to Clients)
create table if not exists public.operations_projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  title text not null,
  department text not null check (department in ('Technology', 'Design', 'Media')),
  status text not null default 'Planned' check (
    status in ('Planned', 'In Progress', 'In Review', 'Completed', 'On Hold')
  ),
  project_value numeric(12,2) not null default 0,
  revisions_used integer not null default 0,
  max_revisions integer not null default 3,
  start_date date,
  deadline date,
  completed_at timestamptz,
  assigned_team uuid[] not null default '{}',
  deliverables text[] not null default '{}',
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_ops_projects_client on public.operations_projects(client_id);
create index if not exists idx_ops_projects_status on public.operations_projects(status);

-- 6. Client Payments & Advances
create table if not exists public.client_payments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  project_id uuid references public.operations_projects(id) on delete set null,
  amount numeric(12,2) not null check (amount >= 0),
  payment_type text not null default 'advance_50' check (
    payment_type in ('advance_50', 'milestone', 'final', 'other')
  ),
  status text not null default 'received' check (status in ('received', 'pending')),
  paid_at timestamptz,
  due_date date,
  reference_note text,
  recorded_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_client_payments_client on public.client_payments(client_id);

-- 7. Operations Tasks, Content & Shoot Schedules
create table if not exists public.operations_tasks (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.clients(id) on delete set null,
  project_id uuid references public.operations_projects(id) on delete set null,
  title text not null,
  department text not null default 'General' check (
    department in ('Technology', 'Design', 'Media', 'Marketing', 'Sales', 'General')
  ),
  task_type text not null default 'task' check (
    task_type in ('task', 'meeting', 'shoot', 'content', 'follow_up')
  ),
  priority text not null default 'Medium' check (
    priority in ('Low', 'Medium', 'High', 'Urgent')
  ),
  status text not null default 'Todo' check (
    status in ('Todo', 'In Progress', 'Review', 'Done')
  ),
  assigned_to uuid references public.profiles(id) on delete set null,
  due_at timestamptz,
  notes text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_ops_tasks_assigned on public.operations_tasks(assigned_to, status);
create index if not exists idx_ops_tasks_due on public.operations_tasks(due_at);

-- Updated triggers
drop trigger if exists trg_clients_updated on public.clients;
create trigger trg_clients_updated before update on public.clients
for each row execute function public.set_updated_at();

drop trigger if exists trg_ops_projects_updated on public.operations_projects;
create trigger trg_ops_projects_updated before update on public.operations_projects
for each row execute function public.set_updated_at();

drop trigger if exists trg_ops_tasks_updated on public.operations_tasks;
create trigger trg_ops_tasks_updated before update on public.operations_tasks
for each row execute function public.set_updated_at();

-- Enable RLS
alter table public.clients enable row level security;
alter table public.client_communications enable row level security;
alter table public.operations_projects enable row level security;
alter table public.client_payments enable row level security;
alter table public.operations_tasks enable row level security;

-- RLS Policies (enforced alongside server-side RBAC checks)
create policy "staff_read_clients" on public.clients
for select to authenticated
using (
  public.current_staff_role() in ('cto_admin', 'ceo_oversight', 'sales')
  or relationship_manager = auth.uid()
  or auth.uid() = any(assigned_team)
);

create policy "staff_write_clients" on public.clients
for all to authenticated
using (
  public.current_staff_role() in ('cto_admin', 'ceo_oversight', 'sales')
  or relationship_manager = auth.uid()
  or auth.uid() = any(assigned_team)
)
with check (public.is_active_staff());

create policy "staff_access_client_comms" on public.client_communications
for all to authenticated
using (public.is_active_staff())
with check (public.is_active_staff());

create policy "staff_read_ops_projects" on public.operations_projects
for select to authenticated
using (
  public.current_staff_role() in ('cto_admin', 'ceo_oversight', 'sales')
  or auth.uid() = any(assigned_team)
);

create policy "staff_write_ops_projects" on public.operations_projects
for all to authenticated
using (
  public.current_staff_role() in ('cto_admin', 'ceo_oversight', 'marketing', 'cinematography')
  or auth.uid() = any(assigned_team)
)
with check (public.is_active_staff());

create policy "staff_access_client_payments" on public.client_payments
for all to authenticated
using (public.current_staff_role() in ('cto_admin', 'ceo_oversight', 'sales'))
with check (public.current_staff_role() in ('cto_admin', 'ceo_oversight', 'sales'));

create policy "staff_read_ops_tasks" on public.operations_tasks
for select to authenticated
using (
  public.current_staff_role() in ('cto_admin', 'ceo_oversight')
  or assigned_to = auth.uid()
  or created_by = auth.uid()
);

create policy "staff_write_ops_tasks" on public.operations_tasks
for all to authenticated
using (public.is_active_staff())
with check (public.is_active_staff());

-- Explicit grants for authenticated & service_role
grant all on public.clients, public.client_communications, public.operations_projects, public.client_payments, public.operations_tasks to service_role;
grant select, insert, update, delete on public.clients, public.client_communications, public.operations_projects, public.client_payments, public.operations_tasks to authenticated;
grant usage, select on sequence public.client_code_seq to authenticated, service_role;
