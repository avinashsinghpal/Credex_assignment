-- TokenTrim (Meterline LLM Cost Optimizer)
-- Two-table separation:
--   1) public.reports: sanitized workload & savings breakdown ONLY (never PII)
--   2) public.leads: email, company, role, spend_band, report_id (never publicly readable)

create table if not exists public.reports (
  id text primary key,
  created_at timestamptz not null default now(),
  workload_lines jsonb not null,
  analysis_result jsonb not null,
  total_current_monthly numeric(12, 2) not null,
  total_optimised_monthly numeric(12, 2) not null,
  total_annual_savings numeric(12, 2) not null
);

create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null,
  company text,
  role text,
  spend_band text,
  alert_only boolean not null default false,
  report_id text not null references public.reports(id) on delete cascade
);

create index if not exists idx_leads_report_id on public.leads(report_id);
create index if not exists idx_leads_created_at on public.leads(created_at desc);

alter table public.reports enable row level security;
alter table public.leads enable row level security;

-- Public can read sanitized reports by unguessable nanoid
create policy "Public can read sanitized reports"
  on public.reports
  for select
  to anon, authenticated
  using (true);

-- Inserts/updates/deletes on reports and all access to leads are restricted to service_role
-- (Next.js server route handlers using SUPABASE_SERVICE_ROLE_KEY).
