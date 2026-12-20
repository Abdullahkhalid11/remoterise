-- =========================================================
-- RemoteRise | Migration 1: core tables
-- =========================================================

create extension if not exists "pgcrypto";

-- ---------- profiles (one row per admin account) ----------
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text not null,
  email       text not null unique,
  role        text not null check (role in ('super_admin', 'contributor')),
  created_at  timestamptz not null default now()
);

-- ---------- platforms (Micro1, Begun, Mercor, ...) ----------
create table public.platforms (
  id           uuid primary key default gen_random_uuid(),
  name         text not null unique,
  website_url  text,
  logo_url     text,
  description  text,
  created_at   timestamptz not null default now()
);

-- ---------- categories ----------
create table public.categories (
  id           uuid primary key default gen_random_uuid(),
  name         text not null unique,
  slug         text not null unique,
  description  text,
  created_at   timestamptz not null default now()
);

-- ---------- jobs ----------
create table public.jobs (
  id                    uuid primary key default gen_random_uuid(),
  title                 text not null check (length(trim(title)) > 0),
  platform_id           uuid not null references public.platforms(id) on delete restrict,
  category_id           uuid not null references public.categories(id) on delete restrict,
  summary               text not null check (length(trim(summary)) > 0),
  skills                text[] not null default '{}',
  job_type              text not null default 'Contract',
  remote_location       text not null default 'Global remote',
  pakistan_status       text not null default 'not_stated'
                        check (pakistan_status in ('confirmed', 'not_stated', 'not_eligible')),
  referral_url          text not null check (referral_url ~* '^https?://'),

  -- optional details (hidden under "More details" in the form)
  company_name          text,
  experience_level      text,
  eligible_countries    text,
  pay_min               numeric check (pay_min is null or pay_min >= 0),
  pay_max               numeric check (pay_max is null or pay_max >= 0),
  pay_currency          text,
  pay_unit              text check (pay_unit is null or pay_unit in ('hourly', 'monthly', 'annual', 'project')),
  pay_note              text,
  application_deadline  date,
  additional_notes      text,

  -- workflow
  status                text not null default 'draft'
                        check (status in ('draft', 'pending', 'published', 'rejected', 'expired')),
  rejection_reason      text,
  submitted_by          uuid references auth.users(id) on delete set null,
  approved_by           uuid references auth.users(id) on delete set null,
  approved_at           timestamptz,
  published_at          timestamptz,
  last_verified_at      date not null default current_date,

  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),

  constraint pay_range_valid check (pay_min is null or pay_max is null or pay_min <= pay_max)
);

create index jobs_status_idx        on public.jobs (status);
create index jobs_category_idx      on public.jobs (category_id);
create index jobs_platform_idx      on public.jobs (platform_id);
create index jobs_submitted_by_idx  on public.jobs (submitted_by);
create index jobs_published_at_idx  on public.jobs (published_at desc);

-- keep updated_at fresh
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger jobs_set_updated_at
before update on public.jobs
for each row execute function public.set_updated_at();

-- ---------- referral_clicks ----------
create table public.referral_clicks (
  id                    uuid primary key default gen_random_uuid(),
  job_id                uuid not null references public.jobs(id) on delete cascade,
  clicked_at            timestamptz not null default now(),
  source                text,
  anonymous_session_id  text
);

create index referral_clicks_job_idx on public.referral_clicks (job_id);
create index referral_clicks_time_idx on public.referral_clicks (clicked_at desc);