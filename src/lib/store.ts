// Demo data layer (localStorage). Swap this file for a Supabase implementation later;
// keep the exported `api` shape the same so no page needs to change.
// Permission checks here only mimic the real rules. Real security = Supabase RLS.
import type { Job, JobStatus, User } from '../types'
import { SEED } from '../data/seed'
import { uid } from './utils'

const KEY = 'remoterise.jobs.v1'
const CLICKS = 'remoterise.clicks.v1'

function load(): Job[] {
  try { const r = localStorage.getItem(KEY); if (r) return JSON.parse(r) as Job[] } catch { /* ignore */ }
  localStorage.setItem(KEY, JSON.stringify(SEED))
  return SEED
}
const save = (jobs: Job[]) => localStorage.setItem(KEY, JSON.stringify(jobs))
const clicks = (): { jobId: string; at: string }[] => { try { return JSON.parse(localStorage.getItem(CLICKS) ?? '[]') } catch { return [] } }

export type JobInput = Omit<Job, 'id' | 'status' | 'submittedBy' | 'submittedByName' | 'createdAt' | 'approvedBy' | 'publishedAt' | 'rejectionReason'>

export const api = {
  async listPublished() { return load().filter((j) => j.status === 'published') },
  async getPublished(id: string) { return load().find((j) => j.id === id && j.status === 'published') ?? null },
  async getAny(id: string, user: User) {
    const j = load().find((x) => x.id === id) ?? null
    if (!j) return null
    return user.role === 'super_admin' || j.submittedBy === user.id ? j : null
  },
  async listAll(user: User) {
    if (user.role !== 'super_admin') throw new Error('Not allowed')
    return load().sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  },
  async listMine(user: User) { return load().filter((j) => j.submittedBy === user.id).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) },

  // Contributor: status forced to draft/pending. Admin: may also publish directly.
  async save(input: JobInput, user: User, intent: 'draft' | 'submit' | 'publish', editId?: string): Promise<Job> {
    const jobs = load()
    if (intent === 'publish' && user.role !== 'super_admin') throw new Error('Only the super admin can publish')
    const status: JobStatus = intent === 'draft' ? 'draft' : intent === 'submit' ? 'pending' : 'published'
    const now = new Date().toISOString()
    if (editId) {
      const i = jobs.findIndex((j) => j.id === editId)
      if (i < 0) throw new Error('Job not found')
      const cur = jobs[i]
      if (user.role === 'contributor') {
        if (cur.submittedBy !== user.id) throw new Error('Not your submission')
        if (!['draft', 'pending', 'rejected'].includes(cur.status)) throw new Error('Published jobs cannot be edited by contributors')
      }
      jobs[i] = { ...cur, ...input, status, rejectionReason: undefined, ...(status === 'published' ? { approvedBy: user.id, publishedAt: cur.publishedAt ?? now } : {}) }
      save(jobs); return jobs[i]
    }
    const job: Job = { ...input, id: uid(), status, submittedBy: user.id, submittedByName: user.name, createdAt: now, ...(status === 'published' ? { approvedBy: user.id, publishedAt: now } : {}) }
    jobs.push(job); save(jobs); return job
  },
  async review(id: string, action: 'approve' | 'reject' | 'unpublish' | 'publish' | 'expire', user: User, reason?: string) {
    if (user.role !== 'super_admin') throw new Error('Only the super admin can do this')
    const jobs = load(); const j = jobs.find((x) => x.id === id)
    if (!j) throw new Error('Job not found')
    const now = new Date().toISOString()
    if (action === 'approve' || action === 'publish') Object.assign(j, { status: 'published', approvedBy: user.id, publishedAt: j.publishedAt ?? now, rejectionReason: undefined, lastVerifiedAt: j.lastVerifiedAt ?? now })
    if (action === 'reject') Object.assign(j, { status: 'rejected', rejectionReason: reason || 'No reason given' })
    if (action === 'unpublish') j.status = 'draft'
    if (action === 'expire') j.status = 'expired'
    save(jobs)
  },
  async remove(id: string, user: User) {
    if (user.role !== 'super_admin') throw new Error('Only the super admin can delete jobs')
    save(load().filter((j) => j.id !== id))
  },
  async recordClick(jobId: string) {
    try { localStorage.setItem(CLICKS, JSON.stringify([...clicks(), { jobId, at: new Date().toISOString() }])) } catch { /* ignore */ }
  },
  async clickCounts() {
    const m: Record<string, number> = {}
    clicks().forEach((c) => { m[c.jobId] = (m[c.jobId] ?? 0) + 1 })
    return { byJob: m, total: clicks().length }
  },
  resetDemo() { localStorage.removeItem(KEY); localStorage.removeItem(CLICKS) },
}
