-- =========================================================
-- RemoteRise | Migration 4: field-based categories
-- Visible tabs: AI & Machine Learning, Engineering, Science,
-- Management & Finance, Social Science.
-- Medical, Legal, Generalist and Other stay in the database for later.
-- Existing jobs keep their links; only category_id changes.
-- =========================================================

begin;

-- 1. Rename the AI category to match its tab
update public.categories
set name = 'AI & Machine Learning'
where name = 'AI/ML';

-- 2. Add the new field categories
insert into public.categories (name, slug) values
  ('Engineering',           'engineering'),
  ('Science',               'science'),
  ('Management & Finance',  'management-finance'),
  ('Social Science',        'social-science')
on conflict (name) do nothing;

-- 3. Move jobs from old categories into the new fields
update public.jobs
set category_id = (select id from public.categories where name = 'AI & Machine Learning')
where category_id in (select id from public.categories where name = 'AI Training');

update public.jobs
set category_id = (select id from public.categories where name = 'Engineering')
where category_id in (select id from public.categories where name in ('Software Engineering', 'Coding'));

update public.jobs
set category_id = (select id from public.categories where name = 'Science')
where category_id in (select id from public.categories where name = 'Data Science');

-- 4. Remove old categories only if no job still uses them
delete from public.categories c
where c.name in ('AI Training', 'Software Engineering', 'Coding', 'Data Science')
  and not exists (select 1 from public.jobs j where j.category_id = c.id);

-- 5. Remove descriptions, so no category text is shown
update public.categories set description = null;

commit;

-- 6. Check: each category with its job count
select c.name, count(j.id) as jobs
from public.categories c
left join public.jobs j on j.category_id = c.id
group by c.name
order by c.name;