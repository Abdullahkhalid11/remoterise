// Real login via Supabase Auth. The role comes from the profiles table.
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from '../lib/supabase'
import type { User } from '../types'

interface Ctx {
  user: User | null
  loading: boolean
  login: (email: string, pw: string) => Promise<boolean>
  logout: () => Promise<void>
}

const AuthCtx = createContext<Ctx>({
  user: null,
  loading: true,
  login: async () => false,
  logout: async () => {},
})
export const useAuth = () => useContext(AuthCtx)

// Reads the admin profile. Returns null if the account has no profile (not an admin).
async function loadProfile(id: string, email: string | undefined): Promise<User | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, email, role')
    .eq('id', id)
    .maybeSingle()
  if (error || !data) return null
  return {
    id: data.id,
    name: data.full_name,
    email: email ?? data.email,
    role: data.role,
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    supabase.auth.getSession().then(async ({ data }) => {
      const s = data.session
      const u = s ? await loadProfile(s.user.id, s.user.email) : null
      if (active) {
        setUser(u)
        setLoading(false)
      }
    })

    const { data: sub } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const u = session ? await loadProfile(session.user.id, session.user.email) : null
      if (active) setUser(u)
    })

    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  const login = async (email: string, pw: string): Promise<boolean> => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password: pw,
    })
    if (error || !data.session) return false
    const u = await loadProfile(data.session.user.id, data.session.user.email)
    if (!u) {
      // Signed in, but not an admin: sign out again
      await supabase.auth.signOut()
      return false
    }
    setUser(u)
    return true
  }

  const logout = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  return <AuthCtx.Provider value={{ user, loading, login, logout }}>{children}</AuthCtx.Provider>
}