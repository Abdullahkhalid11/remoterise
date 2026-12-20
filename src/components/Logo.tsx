export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 font-display text-xl font-bold">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#14b8a6" />
        <path d="M8 22 L14 14 L18 18 L25 8" fill="none" stroke="#07142a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="25" cy="8" r="2.6" fill="#f97316" />
      </svg>
      <span className={light ? 'text-white' : 'text-navy-900'}>Remote<span className="text-ember">Rise</span></span>
    </span>
  )
}
