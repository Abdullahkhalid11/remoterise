import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { api } from '../lib/store'
import { DISCLOSURE } from '../components/Layout'

// Change this to the address visitors should contact you on.
const CONTACT_EMAIL = 'remoterise.contact@gmail.com'

const Page = ({ title, children }: { title: string; children: ReactNode }) => {
  useEffect(() => { document.title = `${title} | RemoteRise` }, [title])
  return <div className="mx-auto max-w-3xl space-y-4 px-4 py-12 leading-relaxed"><h1 className="text-3xl font-bold">{title}</h1>{children}</div>
}

export const About = () => (
  <Page title="About RemoteRise">
    <p>RemoteRise is an independent directory of remote jobs, AI training opportunities, freelance projects and expert work across engineering, science, finance, social science and AI.</p>
    <p>We are not an employer and we are not affiliated with micro1, Mercor, Turing, Begun or any other listed platform.</p>
    <p>Every listing is written in our own words and checked before it is published. Pay is shown only as the platform lists it, and we tell you when pay is output-based. Listings that cannot be verified are removed.</p>
  </Page>
)

export const Contact = () => (
  <Page title="Contact">
    <p>Found a dead link, a wrong detail or a listing that should be removed? Email us and we will check it.</p>
    <p className="panel">Email: <a className="font-bold text-teal-dark" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
    <p className="text-sm text-navy-900/70">We cannot tell you whether you will be selected for a role. Please contact the platform directly for questions about an application.</p>
  </Page>
)

export const Disclosure = () => (
  <Page title="Referral disclosure">
    <p>{DISCLOSURE}</p>
    <p>Click counts on this site show how many people pressed Apply. They do not prove that anyone completed an application or qualified for a reward. That is tracked only by each platform's own referral system.</p>
  </Page>
)

export const Privacy = () => (
  <Page title="Privacy policy">
    <p className="rounded-lg bg-amber-100 px-4 py-3 text-sm text-amber-900">Draft. Have a qualified person review it before launch.</p>
    <p className="text-sm text-navy-900/70">Last updated: [date]</p>

    <h2 className="pt-2 text-xl font-bold">Who we are</h2>
    <p>RemoteRise is an independent job directory run by [your name or business name]. Contact us at <a className="font-bold text-teal-dark" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>

    <h2 className="pt-2 text-xl font-bold">Visitors</h2>
    <p>You can browse RemoteRise without an account. We do not ask for your name, email address or CV.</p>
    <p>When you press Apply, we record the click: which job it was, the time, and a source label. We do not store your name or email address with the click. Our hosting provider keeps standard server logs, which can include IP addresses, to keep the site running and secure.</p>

    <h2 className="pt-2 text-xl font-bold">Administrators and contributors</h2>
    <p>Administrators and contributors sign in with an email address and password, handled by Supabase Auth. We store the account's name, email address and role so the site can work.</p>
    <p>Your sign-in session is kept in your browser's local storage so that you stay signed in. We do not use it for tracking.</p>

    <h2 className="pt-2 text-xl font-bold">Service providers</h2>
    <p>We use Supabase for the database and sign-in, and Vercel for hosting. They process data on our behalf.</p>

    <h2 className="pt-2 text-xl font-bold">Analytics and advertising</h2>
    <p>We do not currently use analytics or advertising trackers. If we add any, we will update this page first.</p>

    <h2 className="pt-2 text-xl font-bold">Your choices</h2>
    <p>You can clear your browser's local storage at any time. To ask what data we hold about you, or to ask us to delete it, email us at the address above.</p>

    <h2 className="pt-2 text-xl font-bold">Changes</h2>
    <p>We will update this page if our practices change, and show the new date at the top.</p>
  </Page>
)

export function Platforms() {
  const [rows, setRows] = useState<[string, number][]>([])
  useEffect(() => {
    void api.listPublished().then((j) => {
      const m = new Map<string, number>()
      j.forEach((x) => m.set(x.platform, (m.get(x.platform) ?? 0) + 1))
      setRows([...m])
    })
  }, [])
  return (
    <Page title="Platforms">
      <p>Platforms with currently published opportunities on RemoteRise.</p>
      <div className="grid gap-3 sm:grid-cols-2">
        {rows.map(([p, n]) => (
          <Link key={p} to={`/jobs?platform=${encodeURIComponent(p)}`} className="panel font-bold hover:border-teal">
            {p}<span className="block text-sm font-normal text-navy-900/60">{n} published</span>
          </Link>
        ))}
      </div>
    </Page>
  )
}