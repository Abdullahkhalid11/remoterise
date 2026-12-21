import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../lib/store'
import type { Job } from '../types'
import { ApplyButton, DemoTag } from '../components/JobBits'
import { DISCLOSURE } from '../components/Layout'
import { fmtComp, fmtDate } from '../lib/utils'
import NotFound from './NotFound'

export default function JobDetails() {
  const { id = '' } = useParams()
  const [job, setJob] = useState<Job | null | undefined>(undefined)
  useEffect(() => { void api.getPublished(id).then(setJob) }, [id])
  useEffect(() => { if (job) document.title = `${job.title} | RemoteRise` }, [job])
  if (job === undefined) return <p className="p-10">Loading opportunity</p>
  if (!job) return <NotFound />
  const comp = fmtComp(job)
  const rows: [string, string][] = [
    ['Platform', job.platform + (job.companyName && job.companyName !== job.platform ? ` (${job.companyName})` : '')],
    ['Category', job.category],
    ['Job type', job.jobType],
    ['Experience level', job.experienceLevel ?? 'Not stated'],
    ['Location', job.remoteLocation],
    ['Eligible countries', job.eligibleCountries.join(', ') || 'Not stated on listing'],
    ['Compensation', comp ?? 'Not verified'],
    ['Application deadline', job.deadline ? fmtDate(job.deadline) : 'None stated'],
    ['Date posted', fmtDate(job.publishedAt ?? job.createdAt)],
    ['Last verified', fmtDate(job.lastVerifiedAt)],
  ]
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Link to="/jobs" className="text-sm font-bold text-teal-dark">Back to all jobs</Link>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {job.isDemo && <DemoTag />}
        <span className="rounded-md bg-navy-900/5 px-2 py-0.5 text-xs font-bold text-navy-900/70">{job.category}</span>
      </div>
      <h1 className="mt-3 text-3xl font-bold md:text-4xl">{job.title}</h1>
      {job.isDemo && <p className="mt-3 rounded-lg bg-amber-100 px-4 py-3 text-sm text-amber-900">This is demonstration data, not a real opening. The Apply link goes to a placeholder page.</p>}

      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_280px]">
        <div className="space-y-6">
          <section className="panel">
            <h2 className="mb-2 text-lg font-bold">About this opportunity</h2>
            <p className="whitespace-pre-line leading-relaxed">{job.description}</p>
          </section>
          <section className="panel">
            <h2 className="mb-2 text-lg font-bold">Required skills</h2>
            <div className="flex flex-wrap gap-2">{job.skills.map((s) => <span key={s} className="rounded bg-navy-900/5 px-2.5 py-1 text-sm">{s}</span>)}</div>
          </section>
          <section className="panel">
            <h2 className="mb-2 text-lg font-bold">How to apply</h2>
            <p className="leading-relaxed">{job.additionalInstructions || 'Press Apply to open the platform\'s own page. Check the platform for its eligibility rules and application steps.'}</p>
          </section>
        </div>
        <aside className="space-y-4">
          <div className="panel">
            <ApplyButton job={job} className="btn-primary w-full" />
            <p className="mt-3 text-xs leading-relaxed text-navy-900/70">{DISCLOSURE}</p>
          </div>
          <dl className="panel space-y-2 text-sm">
            {rows.map(([k, v]) => (
              <div key={k}><dt className="font-bold">{k}</dt><dd className="text-navy-900/80">{v}</dd></div>
            ))}
          </dl>
          {comp && (
            <p className="panel text-xs leading-relaxed text-navy-900/70">
              Pay shown is the platform's listed range. Output-based pay means your actual hourly earnings may vary. Check the platform for full terms.
            </p>
          )}
        </aside>
      </div>
    </div>
  )
}