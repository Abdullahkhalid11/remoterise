import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, ArrowRight } from 'lucide-react'
import { api } from '../lib/store'
import type { Job } from '../types'
import { CATEGORIES } from '../types'
import { JobCard } from '../components/JobBits'

export default function Home() {
  const [jobs, setJobs] = useState<Job[] | null>(null)
  const [q, setQ] = useState('')
  const nav = useNavigate()
  useEffect(() => { void api.listPublished().then((j) => setJobs(j.sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? '')))) }, [])
  const go = (e: FormEvent) => { e.preventDefault(); nav(`/jobs?q=${encodeURIComponent(q)}`) }
  const platforms = jobs ? [...new Set(jobs.map((j) => j.platform))] : []
  return (
    <>
      <section className="bg-navy-900 text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-[1.3fr_1fr] md:py-24">
          <div>
            <h1 className="text-4xl font-bold leading-tight md:text-6xl">Find Your Next Remote Opportunity.</h1>
            <p className="mt-5 max-w-xl text-lg text-white/75">Discover remote AI jobs, expert projects and global opportunities. Find the right opportunity, apply directly and take your career forward.</p>
            <form onSubmit={go} className="mt-8 flex max-w-xl gap-2" role="search">
              <label htmlFor="hq" className="sr-only">Search by keyword or skill</label>
              <input id="hq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Keyword or skill, for example Python" className="input !py-3.5" />
              <button className="btn-primary !px-5"><Search size={18} /> Search</button>
            </form>
            <div className="mt-6 flex flex-wrap gap-2">
              {CATEGORIES.slice(0, 7).map((c) => (
                <Link key={c} to={`/jobs?category=${encodeURIComponent(c)}`} className="rounded-full border border-white/25 px-3.5 py-1.5 text-sm font-bold hover:bg-teal hover:text-navy-950">{c}</Link>
              ))}
            </div>
          </div>
          <div className="self-center rounded-2xl border border-white/15 bg-navy-800 p-6">
            <p className="font-display text-xl font-bold">Checked for Pakistan</p>
            <p className="mt-2 text-sm text-white/70">Every listing carries one of three labels, so you know before you spend time on an interview.</p>
            <ul className="mt-4 space-y-2 text-sm font-bold">
              <li className="rounded-md border-l-4 border-emerald-500 bg-white/5 px-3 py-2">Open to Pakistan (platform confirmed)</li>
              <li className="rounded-md border-l-4 border-amber-400 bg-white/5 px-3 py-2">Platform confirms your country</li>
              <li className="rounded-md border-l-4 border-red-500 bg-white/5 px-3 py-2">Not open to Pakistan</li>
            </ul>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-14">
        <p className="rounded-lg bg-amber-100 px-4 py-3 text-sm text-amber-900">The listings below are demonstration data, not verified live openings.</p>

        <section aria-labelledby="feat">
          <h2 id="feat" className="mb-5 text-2xl font-bold">Featured opportunities</h2>
          {!jobs ? <p>Loading opportunities</p> : jobs.length === 0 ? <p>No published opportunities yet.</p> : (
            <div className="grid gap-5 md:grid-cols-3">{jobs.slice(0, 3).map((j) => <JobCard key={j.id} job={j} />)}</div>
          )}
        </section>

        <section aria-labelledby="cat">
          <h2 id="cat" className="mb-5 text-2xl font-bold">Browse by category</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {CATEGORIES.map((c) => (
              <Link key={c} to={`/jobs?category=${encodeURIComponent(c)}`} className="panel flex items-center justify-between font-bold hover:border-teal">
                {c} <span className="text-sm text-navy-900/50">{jobs ? jobs.filter((j) => j.category === c).length : 0}</span>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="lat">
          <div className="mb-5 flex items-end justify-between">
            <h2 id="lat" className="text-2xl font-bold">Latest opportunities</h2>
            <Link to="/jobs" className="flex items-center gap-1 text-sm font-bold text-teal-dark">All jobs <ArrowRight size={14} /></Link>
          </div>
          <div className="grid gap-5 md:grid-cols-3">{(jobs ?? []).slice(0, 6).map((j) => <JobCard key={j.id} job={j} />)}</div>
        </section>

        <section aria-labelledby="plat">
          <h2 id="plat" className="mb-5 text-2xl font-bold">Browse by platform</h2>
          <div className="flex flex-wrap gap-3">
            {platforms.map((p) => <Link key={p} to={`/jobs?platform=${encodeURIComponent(p)}`} className="panel !py-3 font-bold hover:border-teal">{p}</Link>)}
          </div>
        </section>

        <section aria-labelledby="how" className="rounded-2xl bg-navy-900 p-8 text-white">
          <h2 id="how" className="mb-6 text-2xl font-bold">How RemoteRise works</h2>
          <ol className="grid gap-6 md:grid-cols-3">
            <li><p className="font-display text-lg font-bold text-teal">1. Search</p><p className="mt-1 text-sm text-white/75">Filter by skill, category, platform and Pakistan status.</p></li>
            <li><p className="font-display text-lg font-bold text-teal">2. Read the details</p><p className="mt-1 text-sm text-white/75">See eligibility, pay when verified, and when we last checked the listing.</p></li>
            <li><p className="font-display text-lg font-bold text-teal">3. Apply on the platform</p><p className="mt-1 text-sm text-white/75">The Apply button opens the platform's own page. We never apply for you.</p></li>
          </ol>
        </section>
      </div>
    </>
  )
}
