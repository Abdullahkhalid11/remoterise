import { Link } from 'react-router-dom'
export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="text-5xl font-bold">404</h1>
      <p className="mt-3">That page does not exist, or the job is no longer published.</p>
      <Link to="/jobs" className="btn-primary mt-6">Browse jobs</Link>
    </div>
  )
}
