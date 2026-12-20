import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function Login() {
  const { user, login } = useAuth()
  const nav = useNavigate()
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  if (user) return <Navigate to={user.role === 'super_admin' ? '/admin' : '/contributor'} replace />
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!login(email, pw)) return setErr('Email or password is incorrect.')
    nav('/')
  }
  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="text-3xl font-bold">Admin login</h1>
      <p className="mt-3 rounded-lg bg-amber-100 px-4 py-3 text-sm text-amber-900">
        Demo mode. These accounts live in your browser and are not secure. Real login arrives with Supabase.
        <br />Super admin: admin@remoterise.demo / admin123
        <br />Contributor: partner@remoterise.demo / partner123
      </p>
      <form onSubmit={submit} className="panel mt-5 space-y-4" noValidate>
        <div><label className="label" htmlFor="e">Email</label><input id="e" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" /></div>
        <div><label className="label" htmlFor="p">Password</label><input id="p" type="password" className="input" value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" /></div>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn-primary w-full">Sign in</button>
      </form>
    </div>
  )
}
