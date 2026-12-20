import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../lib/store'
import type { Job } from '../types'
import { CATEGORIES, JOB_TYPES, LEVELS, PAKISTAN_LABEL } from '../types'
import { JobCard } from '../components/JobBits'

const PAGE = 6
const params = ['q', 'category', 'platform', 'level', 'country', 'type', 'pk', 'minComp', 'sort'] as const

export default function Jobs() {
  const [sp, setSp] = useSearchParams()
  const [jobs, setJobs] = useState<Job[] | null>(null)
  const [shown, setShown] = useState(PAGE)
  useEffect(() => { void api.listPublished().then(setJobs) }, [])
  const g = (k: string) => sp.get(k) ?? ''
  const set = (k: string, v: string) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }); setShown(PAGE) }

  const platforms = useMemo(() => [...new Set((jobs ?? []).map((j) => j.platform))].sort(), [jobs])
  const list = useMemo(() => {
    let r = (jobs ?? []).filter((j) => {
      const q = g('q').toLowerCase()
      if (q && !`${j.title} ${j.platform} ${j.description} ${j.skills.join(' ')}`.toLowerCase().includes(q)) return false
      if (g('category') && j.category !== g('category')) return false
      if (g('platform') && j.platform !== g('platform')) return false
      if (g('level') && j.experienceLevel !== g('level')) return false
      if (g('type') && j.jobType !== g('type')) return false
      if (g('pk') && j.pakistanStatus !== g('pk')) return false
      const c = g('country').toLowerCase()
      if (c && !j.eligibleCountries.some((x) => x.toLowerCase().includes(c) || x.toLowerCase() === 'worldwide')) return false
      const min = Number(g('minComp'))
      if (min > 0 && !(j.unit === 'hourly' && j.currency === 'USD' && (j.compMax ?? j.compMin ?? 0) >= min)) return false
      return true
    })
    const date = (j: Job) => j.publishedAt ?? j.createdAt
    if (g('sort') === 'oldest') r = [...r].sort((a, b) => date(a).localeCompare(date(b)))
    else if (g('sort') === 'comp') r = r.filter((j) => j.unit === 'hourly' && j.currency === 'USD').sort((a, b) => (b.compMax ?? b.compMin ?? 0) - (a.compMax ?? a.compMin ?? 0))
    else r = [...r].sort((a, b) => date(b).localeCompare(date(a)))
    return r
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [jobs, sp])

  const Sel = ({ k, label, opts }: { k: string; label: string; opts: [string, string][] }) => (
    <div><label className="label" htmlFor={k}>{label}</label>
      <select id={k} className="input" value={g(k)} onChange={(e) => set(k, e.target.value)}><option value="">Any</option>{opts.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></div>
  )
  const active = params.some((p) => p !== 'sort' && g(p))

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-bold">Browse jobs</h1>
      <div className="panel mt-6 grid gap-4 md:grid-cols-4">
        <div className="md:col-span-2"><label className="label" htmlFor="q">Keyword or skill</label><input id="q" className="input" value={g('q')} onChange={(e) => set('q', e.target.value)} placeholder="Python, annotation, medical" /></div>
        <Sel k="category" label="Category" opts={CATEGORIES.map((c) => [c, c])} />
        <Sel k="platform" label="Platform" opts={platforms.map((c) => [c, c])} />
        <Sel k="level" label="Experience level" opts={LEVELS.map((c) => [c, c])} />
        <Sel k="type" label="Job type" opts={JOB_TYPES.map((c) => [c, c])} />
        <Sel k="pk" label="Pakistan status" opts={Object.entries(PAKISTAN_LABEL)} />
        <div><label className="label" htmlFor="country">Country eligibility</label><input id="country" className="input" value={g('country')} onChange={(e) => set('country', e.target.value)} placeholder="Pakistan, UK" /></div>
        <div><label className="label" htmlFor="minComp">Min hourly pay (USD)</label><input id="minComp" type="number" min={0} className="input" value={g('minComp')} onChange={(e) => set('minComp', e.target.value)} /></div>
        <Sel k="sort" label="Sort by" opts={[['oldest', 'Oldest'], ['comp', 'Highest hourly pay (USD, verified)']]} />
        {active && <div className="flex items-end"><button className="btn-ghost" onClick={() => { setSp({}); setShown(PAGE) }}>Clear filters</button></div>}
      </div>

      {!jobs ? <p className="mt-8">Loading opportunities</p> : list.length === 0 ? (
        <div className="panel mt-8 text-center"><p className="font-bold">No jobs match these filters.</p><p className="text-sm text-navy-900/70">Clear a filter or search with a broader keyword.</p></div>
      ) : (
        <>
          <p className="mt-6 text-sm text-navy-900/70">{list.length} {list.length === 1 ? 'job' : 'jobs'} found</p>
          <div className="mt-3 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{list.slice(0, shown).map((j) => <JobCard key={j.id} job={j} />)}</div>
          {shown < list.length && <div className="mt-8 text-center"><button className="btn-ghost" onClick={() => setShown(shown + PAGE)}>Load more</button></div>}
        </>
      )}
    </div>
  )
}
