// Supabase data layer. Keeps the same `api` shape the pages already use.
// Real security is enforced by Row Level Security in the database.
import type { Job, JobStatus, PakistanStatus, User } from '../types'
import { supabase } from './supabase'
import { csv } from './utils'

const SELECT = '*, platforms(name), categories(name)'

type Row = {
  id: string
  title: string
  summary: string
  skills: string[]
  job_type: string
  remote_location: string
  pakistan_status: string
  referral_url: string
  company_name: string | null
  experience_level: string | null
  eligible_countries: string | null
  pay_min: number | null
  pay_max: number | null
  pay_currency: string | null
  pay_unit: string | null
  application_deadline: string | null
  additional_notes: string | null
  status: JobStatus
  submitted_by: string | null
  approved_by: string | null
  rejection_reason: string | null
  created_at: string
  published_at: string | null
  last_verified_at: string | null
  platforms: { name: string } | null
  categories: { name: string } | null
}

// App labels and database values for Pakistan status
const PK_TO_DB: Record<PakistanStatus, string> = {
  confirmed_open: 'confirmed',
  not_stated: 'not_stated',
  not_open: 'not_eligible',
}
const PK_FROM_DB: Record<string, PakistanStatus> = {
  confirmed: 'confirmed_open',
  not_stated: 'not_stated',
  not_eligible: 'not_open',
}

export type JobInput = Omit<
  Job,
  'id' | 'status' | 'submittedBy' | 'submittedByName' | 'createdAt' | 'approvedBy' | 'publishedAt' | 'rejectionReason'
>

function must<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message)
  return res.data as T
}

// Looks up display names from profiles. Only call this for signed-in users:
// anonymous visitors have no access to profiles.
async function namesFor(ids: (string | null)[]): Promise<Record<string, string>> {
  const unique = [...new Set(ids.filter((x): x is string => !!x))]
  if (unique.length === 0) return {}
  const data = must(await supabase.from('profiles').select('id, full_name').in('id', unique))
  return Object.fromEntries((data as { id: string; full_name: string }[]).map((p) => [p.id, p.full_name]))
}

function toJob(r: Row, names: Record<string, string> = {}): Job {
  return {
    id: r.id,
    title: r.title,
    platform: r.platforms?.name ?? '',
    companyName: r.company_name ?? undefined,
    category: r.categories?.name ?? '',
    description: r.summary,
    skills: r.skills ?? [],
    jobType: r.job_type,
    experienceLevel: r.experience_level ?? undefined,
    remoteLocation: r.remote_location,
    eligibleCountries: csv(r.eligible_countries ?? ''),
    pakistanStatus: PK_FROM_DB[r.pakistan_status] ?? 'not_stated',
    compMin: r.pay_min ?? undefined,
    compMax: r.pay_max ?? undefined,
    currency: r.pay_currency ?? undefined,
    unit: (r.pay_unit ?? undefined) as Job['unit'],
    applicationUrl: r.referral_url,
    deadline: r.application_deadline ?? undefined,
    additionalInstructions: r.additional_notes ?? undefined,
    status: r.status,
    submittedBy: r.submitted_by ?? '',
    submittedByName: names[r.submitted_by ?? ''] ?? '',
    approvedBy: r.approved_by ?? undefined,
    rejectionReason: r.rejection_reason ?? undefined,
    createdAt: r.created_at,
    publishedAt: r.published_at ?? undefined,
    lastVerifiedAt: r.last_verified_at ?? undefined,
  }
}

// Platform and category are stored as ids, so convert their names first
async function lookupId(table: 'platforms' | 'categories', name: string): Promise<string> {
  const row = must(await supabase.from(table).select('id').eq('name', name).maybeSingle()) as { id: string } | null
  if (!row) throw new Error(`"${name}" is not in the ${table} list. Ask the super admin to add it.`)
  return row.id
}

export const api = {
  async listPublished(): Promise<Job[]> {
    const rows = must(
      await supabase.from('jobs').select(SELECT).eq('status', 'published').order('published_at', { ascending: false })
    ) as Row[]
    return rows.map((r) => toJob(r))
  },

  async getPublished(id: string): Promise<Job | null> {
    const r = must(await supabase.from('jobs').select(SELECT).eq('id', id).eq('status', 'published').maybeSingle()) as Row | null
    return r ? toJob(r) : null
  },

  async getAny(id: string, _user: User): Promise<Job | null> {
    // RLS already limits this to the super admin or the job's own submitter
    const r = must(await supabase.from('jobs').select(SELECT).eq('id', id).maybeSingle()) as Row | null
    if (!r) return null
    return toJob(r, await namesFor([r.submitted_by]))
  },

  async listAll(user: User): Promise<Job[]> {
    if (user.role !== 'super_admin') throw new Error('Not allowed')
    const rows = must(await supabase.from('jobs').select(SELECT).order('created_at', { ascending: false })) as Row[]
    const names = await namesFor(rows.map((r) => r.submitted_by))
    return rows.map((r) => toJob(r, names))
  },

  async listMine(user: User): Promise<Job[]> {
    const rows = must(
      await supabase.from('jobs').select(SELECT).eq('submitted_by', user.id).order('created_at', { ascending: false })
    ) as Row[]
    return rows.map((r) => toJob(r, { [user.id]: user.name }))
  },

  // Contributor: status is limited to draft/pending by the database.
  // Super admin: may also publish directly.
  async save(input: JobInput, user: User, intent: 'draft' | 'submit' | 'publish', editId?: string): Promise<Job> {
    if (intent === 'publish' && user.role !== 'super_admin') throw new Error('Only the super admin can publish')
    const status: JobStatus = intent === 'draft' ? 'draft' : intent === 'submit' ? 'pending' : 'published'
    const now = new Date().toISOString()

    const platformId = await lookupId('platforms', input.platform)
    const categoryId = await lookupId('categories', input.category)

    const payload = {
      title: input.title,
      platform_id: platformId,
      category_id: categoryId,
      summary: input.description,
      skills: input.skills,
      job_type: input.jobType,
      remote_location: input.remoteLocation,
      pakistan_status: PK_TO_DB[input.pakistanStatus],
      referral_url: input.applicationUrl,
      company_name: input.companyName || null,
      experience_level: input.experienceLevel || null,
      eligible_countries: input.eligibleCountries.join(', ') || null,
      pay_min: input.compMin ?? null,
      pay_max: input.compMax ?? null,
      pay_currency: input.currency || null,
      pay_unit: input.unit ?? null,
      application_deadline: input.deadline || null,
      additional_notes: input.additionalInstructions || null,
      status,
      rejection_reason: null,
      ...(status === 'published' ? { approved_by: user.id, approved_at: now, published_at: now } : {}),
    }

    if (editId) {
      const r = must(await supabase.from('jobs').update(payload).eq('id', editId).select(SELECT).single()) as Row
      return toJob(r, await namesFor([r.submitted_by]))
    }

    const r = must(
      await supabase.from('jobs').insert({ ...payload, submitted_by: user.id }).select(SELECT).single()
    ) as Row
    return toJob(r, { [user.id]: user.name })
  },

  async review(id: string, action: 'approve' | 'reject' | 'unpublish' | 'publish' | 'expire', user: User, reason?: string) {
    if (user.role !== 'super_admin') throw new Error('Only the super admin can do this')
    const now = new Date().toISOString()
    let patch: Record<string, unknown>
    switch (action) {
      case 'approve':
      case 'publish':
        patch = {
          status: 'published',
          approved_by: user.id,
          approved_at: now,
          published_at: now,
          rejection_reason: null,
          last_verified_at: now.slice(0, 10),
        }
        break
      case 'reject':
        patch = { status: 'rejected', rejection_reason: reason || 'No reason given' }
        break
      case 'unpublish':
        patch = { status: 'draft' }
        break
      case 'expire':
        patch = { status: 'expired' }
        break
    }
    const { error } = await supabase.from('jobs').update(patch).eq('id', id)
    if (error) throw new Error(error.message)
  },

  async remove(id: string, user: User) {
    if (user.role !== 'super_admin') throw new Error('Only the super admin can delete jobs')
    const { error } = await supabase.from('jobs').delete().eq('id', id)
    if (error) throw new Error(error.message)
  },

  // Anyone may log a click, but only on published jobs (enforced by RLS)
  async recordClick(jobId: string) {
    try {
      await supabase.from('referral_clicks').insert({ job_id: jobId, source: 'web' })
    } catch {
      /* click tracking must never block the candidate */
    }
  },

  // Super admin only (RLS)
  async clickCounts() {
    const { data } = await supabase.from('referral_clicks').select('job_id')
    const rows = (data ?? []) as { job_id: string }[]
    const m: Record<string, number> = {}
    rows.forEach((c) => {
      m[c.job_id] = (m[c.job_id] ?? 0) + 1
    })
    return { byJob: m, total: rows.length }
  },

  // Kept so existing pages still compile. Demo data no longer exists.
  resetDemo() {},
}