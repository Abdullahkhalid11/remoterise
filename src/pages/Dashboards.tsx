import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { api } from '../lib/store'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { StatusBadge } from '../components/JobBits'
import { fmtDate } from '../lib/utils'
import type { Job } from '../types'

const Stat = ({ label, value }: { label: string; value: number }) => (
  <div className="panel"><p className="text-3xl font-bold">{value}</p><p className="text-sm text-navy-900/70">{label}</p></div>
)

export function AdminDashboard() {
  const { user } = useAuth()
  const toast = useToast()
  const [jobs, setJobs] = useState<Job[] | null>(null)
  const [clicks, setClicks] = useState<{ byJob: Record<string, number>; total: number }>({ byJob: {}, total: 0 })
  const [filter, setFilter] = useState('')
  const refresh = useCallback(async () => { if (!user) return; setJobs(await api.listAll(user)); setClicks(await api.clickCounts()) }, [user])
  useEffect(() => { void refresh() }, [refresh])
  if (!user || !jobs) return <p className="p-10">Loading dashboard</p>

  const act = async (fn: () => Promise<void>, ok: string) => { try { await fn(); toast(ok); await refresh() } catch (e) { toast((e as Error).message, 'err') } }
  const n = (s: string) => jobs.filter((j) => j.status === s).length
  const rows = jobs.filter((j) => !filter || j.status === filter)
  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-bold">Admin dashboard</h1>
        <div className="flex gap-2"><Link to="/admin/jobs/new" className="btn-primary"><Plus size={16} /> Add job</Link>
          <button className="btn-ghost" onClick={() => { if (confirm('Reset all demo data and clicks?')) { api.resetDemo(); void refresh() } }}>Reset demo data</button></div></div>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-6">
        <Stat label="Total jobs" value={jobs.length} /><Stat label="Published" value={n('published')} /><Stat label="Pending approval" value={n('pending')} />
        <Stat label="Rejected" value={n('rejected')} /><Stat label="Expired" value={n('expired')} /><Stat label="Apply clicks" value={clicks.total} />
      </div>
      <p className="mt-2 text-xs text-navy-900/60">Clicks show Apply presses only. They do not prove an application or a reward. Check each platform's referral dashboard.</p>
      <div className="mt-6 flex items-center gap-3"><label htmlFor="f" className="text-sm font-bold">Show</label>
        <select id="f" className="input !w-auto" value={filter} onChange={(e) => setFilter(e.target.value)}><option value="">All</option>{['pending', 'published', 'draft', 'rejected', 'expired'].map((s) => <option key={s}>{s}</option>)}</select></div>
      <div className="mt-3 overflow-x-auto rounded-xl border border-navy-900/10 bg-white">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead className="bg-navy-900/5"><tr>{['Job title', 'Platform', 'Submitted by', 'Submitted', 'Status', 'Clicks', 'Actions'].map((h) => <th key={h} className="px-3 py-2">{h}</th>)}</tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={7} className="px-3 py-6 text-center">No jobs with this status.</td></tr>}
            {rows.map((j) => (
              <tr key={j.id} className="border-t border-navy-900/10 align-top">
                <td className="px-3 py-2 font-bold"><Link className="hover:text-teal-dark" to={j.status === 'published' ? `/jobs/${j.id}` : `/admin/jobs/${j.id}/edit`}>{j.title}</Link>{j.rejectionReason && <p className="text-xs font-normal text-red-700">Reason: {j.rejectionReason}</p>}</td>
                <td className="px-3 py-2">{j.platform}</td><td className="px-3 py-2">{j.submittedByName}</td><td className="px-3 py-2">{fmtDate(j.createdAt)}</td>
                <td className="px-3 py-2"><StatusBadge s={j.status} /></td><td className="px-3 py-2">{clicks.byJob[j.id] ?? 0}</td>
                <td className="px-3 py-2"><div className="flex flex-wrap gap-1.5">
                  {j.status !== 'draft' && j.status !== 'published' && j.status !== 'rejected' && j.status !== 'expired' ? null : null}
                  <Link className="btn-ghost !px-2 !py-1" to={`/admin/jobs/${j.id}/edit`}>Edit</Link>
                  {(j.status === 'pending') && <><button className="btn-teal !px-2 !py-1" onClick={() => act(() => api.review(j.id, 'approve', user), 'Approved and published')}>Approve</button>
                    <button className="btn-ghost !px-2 !py-1" onClick={() => { const r = prompt('Reason for rejection (shown to the contributor)'); if (r !== null) void act(() => api.review(j.id, 'reject', user, r), 'Rejected') }}>Reject</button></>}
                  {(j.status === 'draft' || j.status === 'rejected' || j.status === 'expired') && <button className="btn-teal !px-2 !py-1" onClick={() => act(() => api.review(j.id, 'publish', user), 'Published')}>Publish</button>}
                  {j.status === 'published' && <><button className="btn-ghost !px-2 !py-1" onClick={() => act(() => api.review(j.id, 'unpublish', user), 'Unpublished')}>Unpublish</button>
                    <button className="btn-ghost !px-2 !py-1" onClick={() => act(() => api.review(j.id, 'expire', user), 'Marked expired')}>Expire</button></>}
                  <button className="btn-danger !px-2 !py-1" onClick={() => { if (confirm(`Delete "${j.title}"? This cannot be undone.`)) void act(() => api.remove(j.id, user), 'Deleted') }}>Delete</button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function ContributorDashboard() {
  const { user } = useAuth()
  const [jobs, setJobs] = useState<Job[] | null>(null)
  useEffect(() => { if (user) void api.listMine(user).then(setJobs) }, [user])
  if (!user || !jobs) return <p className="p-10">Loading dashboard</p>
  const n = (s: string) => jobs.filter((j) => j.status === s).length
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-3xl font-bold">My submissions</h1><Link to="/contributor/jobs/new" className="btn-primary"><Plus size={16} /> Submit new job</Link></div>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4"><Stat label="Total submissions" value={jobs.length} /><Stat label="Pending" value={n('pending')} /><Stat label="Approved" value={n('published')} /><Stat label="Rejected" value={n('rejected')} /></div>
      <div className="mt-6 space-y-3">
        {jobs.length === 0 && <div className="panel text-center">You have not submitted anything yet. Press Submit new job to start.</div>}
        {jobs.map((j) => (
          <div key={j.id} className="panel flex flex-wrap items-center justify-between gap-3">
            <div><p className="font-bold">{j.title}</p><p className="text-sm text-navy-900/70">{j.platform}, submitted {fmtDate(j.createdAt)}</p>
              {j.status === 'rejected' && <p className="mt-1 text-sm text-red-700">Rejected: {j.rejectionReason}. Edit and resubmit.</p>}</div>
            <div className="flex items-center gap-2"><StatusBadge s={j.status} />
              {['draft', 'pending', 'rejected'].includes(j.status) && <Link to={`/contributor/jobs/${j.id}/edit`} className="btn-ghost !py-1.5">Edit</Link>}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
