-- =========================================================
-- RemoteRise | Migration 5: job type labels
-- Renames "Contract" to "Hourly contract" so it matches
-- the new job type list in the app.
-- =========================================================

update public.jobs
set job_type = 'Hourly contract'
where job_type = 'Contract';

-- Check: every job should now use an allowed job type
select title, job_type, status
from public.jobs
order by title;