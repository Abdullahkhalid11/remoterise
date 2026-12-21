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
  category: z.string().min(1, 'Choose a field'),
  jobType: z.string().min(1, 'Choose a job type'),
  skills: z.string().trim().min(1, 'Add at least one keyword, separated by commas'),
  description: z.string().trim().min(1, 'Write a short summary'),
  experienceLevel: z.string().optional(),
  remoteLocation: z.string().trim().min(1, 'Location is required'),
  pakistanStatus: z.enum(['confirmed_open', 'not_stated']),
  compMin: num,
  compMax: num,
  unit: z.string().optional(),
  applicationUrl: z.string().trim().refine((v) => { try { return ['http:', 'https:'].includes(new URL(v).protocol) } catch { return false } }, 'Enter a valid http or https link'),
})
type F = z.infer<typeof schema>

const toForm = (j: Job): F => ({
  title: j.title,
  platform: j.platform,
  category: j.category,
  jobType: j.jobType,
  skills: j.skills.join(', '),
  description: j.description,
  experienceLevel: j.experienceLevel ?? '',
  remoteLocation: j.remoteLocation,
  pakistanStatus: j.pakistanStatus,
  compMin: j.compMin?.toString() ?? '',
  compMax: j.compMax?.toString() ?? '',
  unit: j.unit ?? 'hourly',
  applicationUrl: j.applicationUrl,
})

export default function JobForm() {
  const { id } = useParams()
  const { user } = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const [busy, setBusy] = useState(false)
  const [locked, setLocked] = useState('')
  const { register, handleSubmit, reset, formState: { errors } } = useForm<F>({
    resolver: zodResolver(schema),
    defaultValues: { category: '', jobType: '', pakistanStatus: 'not_stated', remoteLocation: 'Global remote', unit: 'hourly' },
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
      const hasPay = !!(v.compMin || v.compMax)
      const input: JobInput = {
        title: v.title,
        platform: v.platform,
        category: v.category,
        description: v.description,
        skills: csv(v.skills),
        jobType: v.jobType,
        experienceLevel: v.experienceLevel || undefined,
        remoteLocation: v.remoteLocation,
        eligibleCountries: [],
        pakistanStatus: v.pakistanStatus,
        compMin: v.compMin ? Number(v.compMin) : undefined,
        compMax: v.compMax ? Number(v.compMax) : undefined,
        currency: hasPay ? 'USD' : undefined,
        unit: hasPay ? (v.unit as JobInput['unit']) : undefined,
        applicationUrl: v.applicationUrl,
      }
      await api.save(input, user, intent, id)
      toast(intent === 'draft' ? 'Draft saved' : intent === 'submit' ? 'Submitted for approval' : 'Published')
      nav(back)
    } catch (e) {
      toast((e as Error).message, 'err')
    } finally {
      setBusy(false)
    }
  })

  if (locked) return <p className="mx-auto max-w-xl p-10 font-bold">{locked}</p>
  const Err = ({ k }: { k: keyof F }) => (errors[k] ? <p className="err" role="alert">{errors[k]?.message as string}</p> : null)

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold">{id ? 'Edit job' : 'Add a job'}</h1>
      <p className="mt-2 text-sm text-navy-900/70">
        Keep it short. Candidates read the full details on the platform through your referral link.
      </p>

      <form className="panel mt-6 grid gap-4 md:grid-cols-2" noValidate onSubmit={(e) => e.preventDefault()}>
        <div className="md:col-span-2">
          <label className="label" htmlFor="title">Job title *</label>
          <input id="title" className="input" placeholder="ML Engineer (Senior)" {...register('title')} />
          <Err k="title" />
        </div>

        <div>
          <label className="label" htmlFor="platform">Platform *</label>
          <input id="platform" className="input" placeholder="micro1" {...register('platform')} />
          <Err k="platform" />
        </div>

        <div>
          <label className="label" htmlFor="category">Field *</label>
          <select id="category" className="input" {...register('category')}>
            <option value="">Choose</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <Err k="category" />
        </div>

        <div>
          <label className="label" htmlFor="jobType">How it is paid *</label>
          <select id="jobType" className="input" {...register('jobType')}>
            <option value="">Choose</option>
            {JOB_TYPES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <p className="mt-1 text-xs text-navy-900/60">Task-based means paid per accepted task.</p>
          <Err k="jobType" />
        </div>

        <div>
          <label className="label" htmlFor="experienceLevel">Experience level</label>
          <select id="experienceLevel" className="input" {...register('experienceLevel')}>
            <option value="">Not stated</option>
            {LEVELS.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="label" htmlFor="skills">Keywords * (comma separated)</label>
          <input id="skills" className="input" placeholder="Machine learning, Python, MLOps" {...register('skills')} />
          <Err k="skills" />
        </div>

        <div className="md:col-span-2">
          <label className="label" htmlFor="description">Short summary * (1 to 2 sentences, your own words)</label>
          <textarea id="description" rows={3} className="input" placeholder="Contract role for a senior ML engineer on an AI training project. About 15 hours a week." {...register('description')} />
          <Err k="description" />
        </div>

        <div>
          <label className="label" htmlFor="remoteLocation">Location *</label>
          <input id="remoteLocation" className="input" {...register('remoteLocation')} />
          <Err k="remoteLocation" />
        </div>

        <div>
          <label className="label" htmlFor="pakistanStatus">Pakistan status (internal) *</label>
          <select id="pakistanStatus" className="input" {...register('pakistanStatus')}>
            {Object.entries(PAKISTAN_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <p className="mt-1 text-xs text-navy-900/60">Not shown to visitors. Skip any job that excludes Pakistan.</p>
        </div>

        <div>
          <label className="label" htmlFor="compMin">Pay from (USD, optional)</label>
          <input id="compMin" className="input" inputMode="decimal" placeholder="60" {...register('compMin')} />
          <Err k="compMin" />
        </div>

        <div>
          <label className="label" htmlFor="compMax">Pay to (USD, optional)</label>
          <input id="compMax" className="input" inputMode="decimal" placeholder="120" {...register('compMax')} />
          <Err k="compMax" />
        </div>

        <div className="md:col-span-2">
          <label className="label" htmlFor="unit">Pay unit</label>
          <select id="unit" className="input" {...register('unit')}>
            <option value="hourly">Per hour</option>
            <option value="monthly">Per month</option>
            <option value="annual">Per year</option>
            <option value="project">Per project</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className="label" htmlFor="applicationUrl">Referral link *</label>
          <input id="applicationUrl" className="input" placeholder="https://" {...register('applicationUrl')} />
          <Err k="applicationUrl" />
        </div>

        <div className="flex flex-wrap gap-3 md:col-span-2">
          <button type="button" disabled={busy} className="btn-ghost" onClick={run('draft')}>Save draft</button>
          <button type="button" disabled={busy} className="btn-primary" onClick={run('submit')}>Submit for approval</button>
          {isAdmin && <button type="button" disabled={busy} className="btn-teal" onClick={run('publish')}>Publish now</button>}
        </div>
      </form>
    </div>
  )
}