import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LogIn, LogOut, LayoutDashboard } from 'lucide-react'
import Logo from './Logo'
import { useAuth } from '../contexts/AuthContext'

export const DISCLOSURE = "RemoteRise may use referral links when directing candidates to external opportunities. We may receive a referral reward if an eligible candidate completes the platform's required conditions. This does not affect the candidate's application decision or guarantee selection, employment or earnings."

const nav = [['/', 'Home'], ['/jobs', 'Browse Jobs'], ['/platforms', 'Platforms'], ['/about', 'About'], ['/contact', 'Contact']] as const

export default function Layout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const dash = user?.role === 'super_admin' ? '/admin' : '/contributor'
  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-navy-950 px-4 py-2 text-center text-sm text-white/80">
        RemoteRise is independent and not affiliated with any listed platform. Apply buttons are referral links.
      </div>
      <header className="sticky top-0 z-40 border-b border-navy-900/10 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link to="/" aria-label="RemoteRise home"><Logo /></Link>
          <nav className="flex flex-wrap items-center gap-1" aria-label="Main">
            {nav.map(([to, label]) => (
              <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => `rounded-lg px-3 py-2 text-sm font-bold ${isActive ? 'bg-navy-900 text-white' : 'text-navy-900 hover:bg-navy-900/5'}`}>{label}</NavLink>
            ))}
            {user ? (
              <>
                <Link to={dash} className="btn-teal ml-2"><LayoutDashboard size={16} /> Dashboard</Link>
                <button className="btn-ghost" onClick={() => { logout(); navigate('/') }}><LogOut size={16} /> Sign out</button>
              </>
            ) : (
              <Link to="/login" className="btn-ghost ml-2"><LogIn size={16} /> Admin login</Link>
            )}
          </nav>
        </div>
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="bg-navy-950 text-white/80">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3">
          <div><Logo light /><p className="mt-3 text-sm">Discover. Apply. Rise.</p></div>
          <div className="text-sm">
            <p className="mb-2 font-bold text-white">Company</p>
            <ul className="space-y-1">
              <li><Link className="hover:text-white" to="/about">About</Link></li>
              <li><Link className="hover:text-white" to="/contact">Contact</Link></li>
              <li><Link className="hover:text-white" to="/privacy">Privacy Policy</Link></li>
              <li><Link className="hover:text-white" to="/disclosure">Referral Disclosure</Link></li>
            </ul>
          </div>
          <div className="text-xs leading-relaxed"><p className="mb-2 text-sm font-bold text-white">Referral disclosure</p>{DISCLOSURE}</div>
        </div>
      </footer>
    </div>
  )
}
