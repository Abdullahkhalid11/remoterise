# RemoteRise

Discover. Apply. Rise.

RemoteRise is an independent directory of remote expert work: AI training, engineering, science, management and finance, and social science. Listings are short summaries that link to the platform's own application page through a referral link.

RemoteRise is not an employer and is not affiliated with any platform it lists.

**Live demo:** https://remoterise-tau.vercel.app/

---

## Features

- Browse jobs by field tab, with keyword, platform, experience level, job type, country and minimum hourly pay filters
- Job detail pages with summary, skills, how-to-apply guidance, and a referral Apply button
- Output-based pay note on every job that shows pay
- Admin dashboard: add, edit, approve, reject, publish, unpublish, expire and delete jobs
- Contributor dashboard: submit jobs for approval and edit unpublished submissions
- Anonymous referral click tracking, recorded only for published jobs
- Role-based access enforced in the database with Row Level Security, not only in the UI

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS, React Router, React Hook Form, Zod, Lucide icons
- **Backend:** Supabase (PostgreSQL, Auth, Row Level Security)
- **Hosting:** Vercel

## Project structure

```
remoterise/
├── src/
│   ├── components/     Layout, JobBits (cards, badges, Apply button), Logo
│   ├── contexts/       AuthContext (Supabase sign-in and roles), ToastContext
│   ├── lib/            supabase.ts (client), store.ts (data layer), utils.ts
│   ├── pages/          Home, Jobs, JobDetails, JobForm, Dashboards, Login,
│   │                   StaticPages (About, Contact, Privacy, Disclosure), NotFound
│   ├── types/          Shared types and category lists
│   ├── App.tsx         Routes and route guards
│   └── main.tsx
├── supabase/
│   └── migrations/     SQL migrations, run in order
├── .env.example        Template for required environment variables
├── vercel.json         Rewrite rule so client-side routes work on refresh
└── README.md
```

## Local setup

**Requirements:** Node.js 20 or newer, npm, and a Supabase project.

```bash
git clone https://github.com/Abdullahkhalid11/remoterise.git
cd remoterise
npm install
cp .env.example .env
```

Edit `.env` and set:

```
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-or-publishable-key
```

Then start the development server:

```bash
npm run dev
```

Open http://localhost:5173.

Use only the public anon or publishable key in the frontend. Never add the service-role key to this project.

## Scripts

| Command             | Purpose                                            |
| ------------------- | -------------------------------------------------- |
| `npm run dev`     | Start the local development server                 |
| `npm run build`   | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally                 |

## Database setup

Create a Supabase project, then run the migrations in `supabase/migrations/` in numeric order in the Supabase SQL Editor:

1. `01_core_tables.sql`: tables, indexes and timestamps
2. `02_rls_and_guards.sql`: grants, Row Level Security policies and the approval guard
3. `04_field_categories.sql`: field categories
4. `05_job_type_labels.sql`: job type labels

Then create the admin accounts:

1. In Supabase, go to **Authentication → Users** and create each user with Auto Confirm enabled.
2. Insert a matching row in `public.profiles` for each user, with the user's ID, name, email and role (`super_admin` or `contributor`). Starter platforms and categories must exist before jobs can be saved. Add new platforms with a SQL insert into `public.platforms`.

Seed data that contains real account IDs or emails is kept out of this repository on purpose.

## Deployment (Vercel)

1. Import the GitHub repository into Vercel. The framework preset is **Vite**, the build command is `npm run build`, and the output directory is `dist`.
2. Add the two environment variables (`VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`) before the first deploy. Vite bakes them into the build, so redeploy after any change.
3. In Supabase, go to **Authentication → URL Configuration** and set the Site URL to your deployed address. Add `https://your-domain/**` to the redirect URLs.
4. `vercel.json` rewrites all routes to `index.html`, so pages such as `/jobs` load directly on refresh.

## Data model

- **Jobs** have a status of `draft`, `pending`, `published`, `rejected` or `expired`. Only `published` jobs are visible to visitors.
- **Contributors** can create jobs as `draft` or `pending`, and can edit only their own unpublished jobs. They cannot publish, approve or change referral links after publication.
- **Super admins** can do everything, including approval and publishing.
- **Referral clicks** are stored with the job ID, a timestamp and a source label. Visitors can insert clicks only for published jobs.

## Content policy

Listings are written in the maintainers' own words and show only pay the platform has published. Pay that is output-based is labelled as such. Listings that cannot be verified are removed.

## Known limitations

- Referral click counts show Apply presses only. They do not prove an application or a reward.
- New platforms and categories are added through the Supabase SQL Editor, not the app.
- The admin job form keeps an internal Pakistan eligibility field, which is never shown to visitors.
- The production bundle is about 650 KB. Code splitting is not yet implemented.
- Mobile layout has not been fully tested.

## Contributing

This is a private project for now. Contributions, bug reports and suggestions are welcome from invited collaborators.

## Contact

Questions, corrections or removal requests: remoterise.contact@gmail.com

## License

All rights reserved. A license will be added before the repository is made public.
