import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { api, type JobInput } from '../lib/store'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { CATEGORIES, JOB_TYPES, LEVELS, PAKISTAN_LABEL, type Job } from '../types'
import { csv } from '../lib/utils'

const num = z.string().optional().refine((v) => !v || (!isNaN(Number(v)) && Number(v) >= 0), 'Enter a number')
const schema = z.object({
  title: z.string().trim().min(1, 'Job title is required'),
  platform: z.string().trim().min(1, 'Platform name is required'),
  companyName: z.string().optional(),
  category: z.string().min(1, 'Choose a category'),
  description: z.string().trim().min(1, 'Description is required'),
  skills: z.string().trim().min(1, 'Add at least one skill, separated by commas'),
  jobType: z.string().min(1, 'Choose a job type'),
  experienceLevel: z.string().optional(),
  remoteLocation: z.string().trim().min(1, 'Remote location is required'),
  eligibleCountries: z.string().optional(),
  pakistanStatus: z.enum(['confirmed_open', 'not_stated']),
  compMin: num, compMax: num,
  currency: z.string().optional(), unit: z.string().optional(),
  applicationUrl: z.string().trim().refine((v) => { try { return ['http:', 'https:'].includes(new URL(v).protocol) } catch { return false } }, 'Enter a valid http or https URL'),
  deadline: z.string().optional(), additionalInstructions: z.string().optional(), lastVerifiedAt: z.string().optional(),
})
type F = z.infer<typeof schema>

const toForm = (j: Job): F => ({ title: j.title, platform: j.platform, companyName: j.companyName ?? '', category: j.category, description: j.description, skills: j.skills.join(', '), jobType: j.jobType, experienceLevel: j.experienceLevel ?? '', remoteLocation: j.remoteLocation, eligibleCountries: j.eligibleCountries.join(', '), pakistanStatus: j.pakistanStatus, compMin: j.compMin?.toString() ?? '', compMax: j.compMax?.toString() ?? '', currency: j.currency ?? '', unit: j.unit ?? '', applicationUrl: j.applicationUrl, deadline: j.deadline ?? '', additionalInstructions: j.additionalInstructions ?? '', lastVerifiedAt: j.lastVerifiedAt?.slice(0, 10) ?? '' })

export default function JobForm() {
  const { id } = useParams()
  const { user } = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const [busy, setBusy] = useState(false)
  const [locked, setLocked] = useState('')
  const { register, handleSubmit, reset, formState: { errors } } = useForm<F>({
    resolver: zodResolver(schema),
    defaultValues: { category: '', jobType: '', pakistanStatus: 'not_stated', remoteLocation: 'Remote', currency: 'USD', unit: 'hourly' },
  })
  const isAdmin = user?.role === 'super_admin'
  const back = isAdmin ? '/admin' : '/contributor'

  useEffect(() => {
    if (!id || !user) return
    void api.getAny(id, user).then((j) => {
      if (!j) return setLocked('Job not found or not yours.')
      if (!isAdmin && !['draft', 'pending', 'rejected'].includes(j.status)) return setLocked('Published jobs cannot be edited by contributors.')
      reset(toForm(j))
    })
  }, [id, user, isAdmin, reset])

  const run = (intent: 'draft' | 'submit' | 'publish') => handleSubmit(async (v) => {
    if (!user) return
    setBusy(true)
    try {
      const input: JobInput = {
        title: v.title, platform: v.platform, companyName: v.companyName || undefined, category: v.category, description: v.description,
        skills: csv(v.skills), jobType: v.jobType, experienceLevel: v.experienceLevel || undefined, remoteLocation: v.remoteLocation,
        eligibleCountries: csv(v.eligibleCountries), pakistanStatus: v.pakistanStatus,
        compMin: v.compMin ? Number(v.compMin) : undefined, compMax: v.compMax ? Number(v.compMax) : undefined,
        currency: v.compMin || v.compMax ? v.currency || undefined : undefined, unit: v.compMin || v.compMax ? (v.unit as JobInput['unit']) : undefined,
        applicationUrl: v.applicationUrl, deadline: v.deadline || undefined, additionalInstructions: v.additionalInstructions || undefined,
        lastVerifiedAt: v.lastVerifiedAt ? new Date(v.lastVerifiedAt).toISOString() : undefined,
      }
      await api.save(input, user, intent, id)
      toast(intent === 'draft' ? 'Draft saved' : intent === 'submit' ? 'Submitted for approval' : 'Published')
      nav(back)
    } catch (e) { toast((e as Error).message, 'err') } finally { setBusy(false) }
  })

  if (locked) return <p className="mx-auto max-w-xl p-10 font-bold">{locked}</p>
  const Err = ({ k }: { k: keyof F }) => (errors[k] ? <p className="err" role="alert">{errors[k]?.message as string}</p> : null)
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">{id ? 'Edit job' : 'Submit a new job'}</h1>
      <p className="mt-2 text-sm text-navy-900/70">{isAdmin ? 'As super admin you can publish directly.' : 'Submissions go to Pending. Only the super admin can publish.'} Write the description in your own words. Add pay only if you verified it.</p>
      <form className="panel mt-6 grid gap-4 md:grid-cols-2" noValidate onSubmit={(e) => e.preventDefault()}>
        <div className="md:col-span-2"><label className="label" htmlFor="title">Job title *</label><input id="title" className="input" {...register('title')} /><Err k="title" /></div>
        <div><label className="label" htmlFor="platform">Platform name *</label><input id="platform" className="input" {...register('platform')} /><Err k="platform" /></div>
        <div><label className="label" htmlFor="companyName">Company name</label><input id="companyName" className="input" {...register('companyName')} /></div>
        <div><label className="label" htmlFor="category">Category *</label><select id="category" className="input" {...register('category')}><option value="">Choose</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select><Err k="category" /></div>
        <div><label className="label" htmlFor="jobType">Job type *</label><select id="jobType" className="input" {...register('jobType')}><option value="">Choose</option>{JOB_TYPES.map((c) => <option key={c}>{c}</option>)}</select><Err k="jobType" /></div>
        <div className="md:col-span-2"><label className="label" htmlFor="description">Description * (60 to 120 words, your own words)</label><textarea id="description" rows={6} className="input" {...register('description')} /><Err k="description" /></div>
        <div className="md:col-span-2"><label className="label" htmlFor="skills">Required skills * (comma separated)</label><input id="skills" className="input" {...register('skills')} /><Err k="skills" /></div>
        <div><label className="label" htmlFor="experienceLevel">Experience level</label><select id="experienceLevel" className="input" {...register('experienceLevel')}><option value="">Not stated</option>{LEVELS.map((c) => <option key={c}>{c}</option>)}</select></div>
        <div><label className="label" htmlFor="remoteLocation">Remote location *</label><input id="remoteLocation" className="input" {...register('remoteLocation')} /><Err k="remoteLocation" /></div>
        <div><label className="label" htmlFor="eligibleCountries">Eligible countries (comma separated)</label><input id="eligibleCountries" className="input" {...register('eligibleCountries')} placeholder="Worldwide, or Pakistan, India" /></div>
        <div><label className="label" htmlFor="pakistanStatus">Pakistan status *</label><select id="pakistanStatus" className="input" {...register('pakistanStatus')}>{Object.entries(PAKISTAN_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
          <p className="mt-1 text-xs text-navy-900/60">Choose "Open to Pakistan" only if the platform confirms it in writing. Do not post jobs that exclude Pakistan.</p></div>
        <div><label className="label" htmlFor="compMin">Pay minimum (verified only)</label><input id="compMin" className="input" inputMode="decimal" {...register('compMin')} /><Err k="compMin" /></div>
        <div><label className="label" htmlFor="compMax">Pay maximum</label><input id="compMax" className="input" inputMode="decimal" {...register('compMax')} /><Err k="compMax" /></div>
        <div><label className="label" htmlFor="currency">Currency</label><input id="currency" className="input" {...register('currency')} /></div>
        <div><label className="label" htmlFor="unit">Pay unit</label><select id="unit" className="input" {...register('unit')}><option>hourly</option><option>monthly</option><option>annual</option><option>project</option></select></div>
        <div className="md:col-span-2"><label className="label" htmlFor="applicationUrl">Referral / application URL *</label><input id="applicationUrl" className="input" placeholder="https://" {...register('applicationUrl')} /><Err k="applicationUrl" /></div>
        <div><label className="label" htmlFor="deadline">Application deadline</label><input id="deadline" type="date" className="input" {...register('deadline')} /></div>
        <div><label className="label" htmlFor="lastVerifiedAt">Last verified date</label><input id="lastVerifiedAt" type="date" className="input" {...register('lastVerifiedAt')} /></div>
        <div className="md:col-span-2"><label className="label" htmlFor="additionalInstructions">Additional instructions</label><textarea id="additionalInstructions" rows={3} className="input" {...register('additionalInstructions')} /></div>
        <div className="flex flex-wrap gap-3 md:col-span-2">
          <button type="button" disabled={busy} className="btn-ghost" onClick={run('draft')}>Save draft</button>
          <button type="button" disabled={busy} className="btn-primary" onClick={run('submit')}>Submit for approval</button>
          {isAdmin && <button type="button" disabled={busy} className="btn-teal" onClick={run('publish')}>Publish now</button>}
        </div>
      </form>
    </div>
  )
}