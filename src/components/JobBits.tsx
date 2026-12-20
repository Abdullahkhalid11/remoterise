import { Link } from 'react-router-dom'
import { ExternalLink, MapPin, Clock, BadgeCheck } from 'lucide-react'
import type { Job, JobStatus, PakistanStatus } from '../types'
import { PAKISTAN_LABEL } from '../types'
import { fmtComp, fmtDate } from '../lib/utils'
import { api } from '../lib/store'

const pk: Record<PakistanStatus, string> = {
  confirmed_open: 'bg-emerald-100 text-emerald-900 border-emerald-600',
  confirm_on_platform: 'bg-amber-100 text-amber-900 border-amber-600',
  not_open: 'bg-red-100 text-red-900 border-red-600',
}
const edge: Record<PakistanStatus, string> = { confirmed_open: 'border-l-emerald-600', confirm_on_platform: 'border-l-amber-500', not_open: 'border-l-red-600' }

export const PakistanBadge = ({ s }: { s: PakistanStatus }) => (
  <span className={`inline-block rounded-md border px-2 py-0.5 text-xs font-bold ${pk[s]}`}>{PAKISTAN_LABEL[s]}</span>
)

const st: Record<JobStatus, string> = {
  draft: 'bg-slate-200 text-slate-800', pending: 'bg-amber-100 text-amber-900', published: 'bg-emerald-100 text-emerald-900',
  rejected: 'bg-red-100 text-red-900', expired: 'bg-slate-300 text-slate-700',
}
export const StatusBadge = ({ s }: { s: JobStatus }) => <span className={`rounded-md px-2 py-0.5 text-xs font-bold capitalize ${st[s]}`}>{s}</span>

export const DemoTag = () => <span className="rounded-md bg-navy-900 px-2 py-0.5 text-xs font-bold text-white">Demonstration data</span>

export function JobCard({ job }: { job: Job }) {
  const comp = fmtComp(job)
  return (
    <article className={`flex flex-col rounded-xl border border-l-4 border-navy-900/10 bg-white p-5 ${edge[job.pakistanStatus]}`}>
      <div className="mb-1 flex flex-wrap items-center gap-2 text-xs font-bold text-navy-900/60">
        <span>{job.platform}</span><span aria-hidden="true">/</span><span>{job.category}</span>
        {job.isDemo && <DemoTag />}
      </div>
      <h3 className="text-lg font-bold leading-snug"><Link to={`/jobs/${job.id}`} className="hover:text-teal-dark">{job.title}</Link></h3>
      <div className="mt-2"><PakistanBadge s={job.pakistanStatus} /></div>
      <ul className="mt-3 space-y-1 text-sm text-navy-900/80">
        <li className="flex items-center gap-2"><MapPin size={14} />{job.remoteLocation}{job.eligibleCountries.length ? `, ${job.eligibleCountries.join(', ')}` : ''}</li>
        <li className="flex items-center gap-2"><Clock size={14} />{job.jobType}{job.experienceLevel ? `, ${job.experienceLevel} level` : ''}</li>
        {comp && <li className="flex items-center gap-2"><BadgeCheck size={14} />{comp}</li>}
      </ul>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {job.skills.slice(0, 4).map((s) => <span key={s} className="rounded bg-navy-900/5 px-2 py-0.5 text-xs">{s}</span>)}
      </div>
      <div className="mt-4 flex items-center justify-between pt-2 text-xs text-navy-900/60">
        <span>Posted {fmtDate(job.publishedAt ?? job.createdAt)}</span>
        <Link to={`/jobs/${job.id}`} className="btn-ghost !py-1.5">View details</Link>
      </div>
    </article>
  )
}

export function ApplyButton({ job, className = 'btn-primary' }: { job: Job; className?: string }) {
  let valid = false
  try { valid = ['http:', 'https:'].includes(new URL(job.applicationUrl).protocol) } catch { /* invalid */ }
  if (!valid) return <button className={className} disabled>Application link unavailable</button>
  // Opens the exact stored URL. No generic redirect endpoint, so no open-redirect risk.
  return (
    <a href={job.applicationUrl} target="_blank" rel="noopener noreferrer sponsored" className={className} onClick={() => { void api.recordClick(job.id) }}>
      Apply now <ExternalLink size={16} />
    </a>
  )
}
