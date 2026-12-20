export const fmtDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Not recorded')
export const csv = (s?: string) => (s ?? '').split(',').map((x) => x.trim()).filter(Boolean)
export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random()))
export function fmtComp(j: { compMin?: number; compMax?: number; currency?: string; unit?: string }) {
  if (j.compMin == null && j.compMax == null) return null
  const n = (v?: number) => (v == null ? '' : v.toLocaleString())
  const range = j.compMin != null && j.compMax != null ? `${n(j.compMin)} to ${n(j.compMax)}` : n(j.compMin ?? j.compMax)
  return `${j.currency ?? ''} ${range} ${j.unit ?? ''}`.trim()
}
