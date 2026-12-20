-- =========================================================
-- RemoteRise | Migration 2: grants, RLS, and approval guard
-- =========================================================

-- ---------- helper: current user's role ----------
create or replace function public.current_role_name()
returns text language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid();
$$;

-- ---------- enable RLS on every table ----------
alter table public.profiles        enable row level security;
alter table public.platforms       enable row level security;
alter table public.categories      enable row level security;
alter table public.jobs            enable row level security;
alter table public.referral_clicks enable row level security;

-- ---------- grants (RLS still decides the actual rows) ----------
grant usage on schema public to anon, authenticated;

grant select on public.platforms, public.categories to anon, authenticated;
grant select on public.jobs to anon, authenticated;
grant insert, update, delete on public.jobs to authenticated;
grant select, insert, update, delete on public.platforms, public.categories to authenticated;
grant select on public.profiles to authenticated;
grant insert on public.referral_clicks to anon, authenticated;
grant select on public.referral_clicks to authenticated;

-- ---------- profiles ----------
create policy "users read own profile"
on public.profiles for select to authenticated
using (id = auth.uid() or public.current_role_name() = 'super_admin');

create policy "super admin manages profiles"
on public.profiles for all to authenticated
using (public.current_role_name() = 'super_admin')
with check (public.current_role_name() = 'super_admin');

-- ---------- platforms & categories ----------
create policy "public reads platforms"
on public.platforms for select to anon, authenticated
using (true);

create policy "super admin manages platforms"
on public.platforms for all to authenticated
using (public.current_role_name() = 'super_admin')
with check (public.current_role_name() = 'super_admin');

create policy "public reads categories"
on public.categories for select to anon, authenticated
using (true);

create policy "super admin manages categories"
on public.categories for all to authenticated
using (public.current_role_name() = 'super_admin')
with check (public.current_role_name() = 'super_admin');

-- ---------- jobs: public reads only published ----------
create policy "public reads published jobs"
on public.jobs for select to anon, authenticated
using (status = 'published');

-- super admin sees and manages everything
create policy "super admin reads all jobs"
on public.jobs for select to authenticated
using (public.current_role_name() = 'super_admin');

create policy "super admin manages jobs"
on public.jobs for all to authenticated
using (public.current_role_name() = 'super_admin')
with check (public.current_role_name() = 'super_admin');

-- contributor reads own submissions
create policy "contributor reads own jobs"
on public.jobs for select to authenticated
using (submitted_by = auth.uid());

-- contributor creates drafts/pending only, as themselves
create policy "contributor inserts own jobs"
on public.jobs for insert to authenticated
with check (
  public.current_role_name() = 'contributor'
  and submitted_by = auth.uid()
  and status in ('draft', 'pending')
);

-- contributor edits own draft/pending/rejected jobs; cannot change status to published
create policy "contributor updates own unpublished jobs"
on public.jobs for update to authenticated
using (
  public.current_role_name() = 'contributor'
  and submitted_by = auth.uid()
  and status in ('draft', 'pending', 'rejected')
)
with check (
  public.current_role_name() = 'contributor'
  and submitted_by = auth.uid()
  and status in ('draft', 'pending')
);

-- ---------- referral clicks ----------
create policy "anyone can log a click"
on public.referral_clicks for insert to anon, authenticated
with check (
  exists (select 1 from public.jobs j where j.id = job_id and j.status = 'published')
);

create policy "super admin reads clicks"
on public.referral_clicks for select to authenticated
using (public.current_role_name() = 'super_admin');

-- ---------- approval guard (defence in depth) ----------
-- Contributors cannot set approval or publishing fields, even if a policy slips.
create or replace function public.guard_job_fields()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.current_role_name() = 'contributor' then
    if tg_op = 'INSERT' then
      new.approved_by   := null;
      new.approved_at   := null;
      new.published_at  := null;
      new.rejection_reason := null;
    else
      new.approved_by   := old.approved_by;
      new.approved_at   := old.approved_at;
      new.published_at  := old.published_at;
      new.rejection_reason := old.rejection_reason;
      new.referral_url  := old.referral_url;
    end if;
  end if;
  return new;
end;
$$;

create trigger jobs_guard_fields
before insert or update on public.jobs
for each row execute function public.guard_job_fields();