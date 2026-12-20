import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import type { ReactNode } from 'react'
import Layout from './components/Layout'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ToastProvider } from './contexts/ToastContext'
import type { Role } from './types'
import Home from './pages/Home'
import Jobs from './pages/Jobs'
import JobDetails from './pages/JobDetails'
import Login from './pages/Login'
import JobForm from './pages/JobForm'
import NotFound from './pages/NotFound'
import { AdminDashboard, ContributorDashboard } from './pages/Dashboards'
import { About, Contact, Disclosure, Platforms, Privacy } from './pages/StaticPages'

function Guard({ role, children }: { role: Role; children: ReactNode }) {
  const { user, loading } = useAuth()
  if (loading) return <p className="px-4 py-14 text-center">Checking session…</p>
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== role) return <Navigate to={user.role === 'super_admin' ? '/admin' : '/contributor'} replace />
  return <>{children}</>
}

export default function App() {
  return (
    <AuthProvider><ToastProvider><BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="jobs" element={<Jobs />} />
          <Route path="jobs/:id" element={<JobDetails />} />
          <Route path="platforms" element={<Platforms />} />
          <Route path="about" element={<About />} />
          <Route path="contact" element={<Contact />} />
          <Route path="privacy" element={<Privacy />} />
          <Route path="disclosure" element={<Disclosure />} />
          <Route path="login" element={<Login />} />
          <Route path="admin" element={<Guard role="super_admin"><AdminDashboard /></Guard>} />
          <Route path="admin/jobs/new" element={<Guard role="super_admin"><JobForm /></Guard>} />
          <Route path="admin/jobs/:id/edit" element={<Guard role="super_admin"><JobForm /></Guard>} />
          <Route path="contributor" element={<Guard role="contributor"><ContributorDashboard /></Guard>} />
          <Route path="contributor/jobs/new" element={<Guard role="contributor"><JobForm /></Guard>} />
          <Route path="contributor/jobs/:id/edit" element={<Guard role="contributor"><JobForm /></Guard>} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </BrowserRouter></ToastProvider></AuthProvider>
  )
}
