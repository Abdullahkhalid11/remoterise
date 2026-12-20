// DEMO AUTH ONLY. Credentials are hard-coded in the browser and are NOT secure.
// Replaced by Supabase Auth in the backend phase.
import { createContext, useContext, useState, type ReactNode } from 'react'
import type { User } from '../types'

const DEMO_USERS: (User & { password: string })[] = [
  { id: 'u-admin', name: 'Abdullah', email: 'admin@remoterise.demo', role: 'super_admin', password: 'admin123' },
  { id: 'u-contrib', name: 'Partner', email: 'partner@remoterise.demo', role: 'contributor', password: 'partner123' },
]
const KEY = 'remoterise.session.v1'

interface Ctx { user: User | null; login: (email: string, pw: string) => boolean; logout: () => void }
const AuthCtx = createContext<Ctx>({ user: null, login: () => false, logout: () => {} })
export const useAuth = () => useContext(AuthCtx)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try { return JSON.parse(localStorage.getItem(KEY) ?? 'null') } catch { return null }
  })
  const login = (email: string, pw: string) => {
    const u = DEMO_USERS.find((x) => x.email === email.trim().toLowerCase() && x.password === pw)
    if (!u) return false
    const { password: _p, ...safe } = u
    localStorage.setItem(KEY, JSON.stringify(safe)); setUser(safe); return true
  }
  const logout = () => { localStorage.removeItem(KEY); setUser(null) }
  return <AuthCtx.Provider value={{ user, login, logout }}>{children}</AuthCtx.Provider>
}
