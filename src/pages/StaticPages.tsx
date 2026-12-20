import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { api } from '../lib/store'
import { DISCLOSURE } from '../components/Layout'
import type { ReactNode } from 'react'

const Page = ({ title, children }: { title: string; children: ReactNode }) => {
  useEffect(() => { document.title = `${title} | RemoteRise` }, [title])
  return <div className="mx-auto max-w-3xl space-y-4 px-4 py-12 leading-relaxed"><h1 className="text-3xl font-bold">{title}</h1>{children}</div>
}
export const About = () => (
  <Page title="About RemoteRise">
    <p>RemoteRise is an independent directory of remote jobs, AI training opportunities, freelance projects and expert work. We are not an employer and we are not affiliated with Micro1, Mercor, Turing or any other listed platform.</p>
    <p>Every listing is written in our own words and checked by a second person before it is published. We show pay only when it is verified, and we label whether each opportunity is open to candidates in Pakistan.</p>
  </Page>
)
export const Contact = () => (
  <Page title="Contact"><p>Found a dead link or a wrong eligibility label? Tell us and we will fix or remove the listing.</p>
    <p className="panel">Email: <strong>set your contact address in src/pages/StaticPages.tsx</strong></p></Page>
)
export const Disclosure = () => (<Page title="Referral disclosure"><p>{DISCLOSURE}</p><p>Click counts on this site show how many people pressed Apply. They do not prove that anyone completed an application or qualified for a reward. That is tracked only by each platform's own referral system.</p></Page>)
export const Privacy = () => (
  <Page title="Privacy policy">
    <p className="rounded-lg bg-amber-100 px-4 py-3 text-sm text-amber-900">Draft. Have a qualified person review it before launch.</p>
    <p>Visitors do not need an account. When you press Apply we record an anonymous click against the job, with no name, email or IP address. Administrators sign in with an email and password handled by our authentication provider.</p>
  </Page>
)
export function Platforms() {
  const [rows, setRows] = useState<[string, number][]>([])
  useEffect(() => { void api.listPublished().then((j) => { const m = new Map<string, number>(); j.forEach((x) => m.set(x.platform, (m.get(x.platform) ?? 0) + 1)); setRows([...m]) }) }, [])
  return (
    <Page title="Companies and platforms">
      <p>Platforms with published opportunities. Listings are demonstration data for now.</p>
      <div className="grid gap-3 sm:grid-cols-2">{rows.map(([p, n]) => <Link key={p} to={`/jobs?platform=${encodeURIComponent(p)}`} className="panel font-bold hover:border-teal">{p}<span className="block text-sm font-normal text-navy-900/60">{n} published</span></Link>)}</div>
    </Page>
  )
}
