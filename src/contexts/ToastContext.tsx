import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'

type T = { id: number; msg: string; kind: 'ok' | 'err' }
const Ctx = createContext<(msg: string, kind?: 'ok' | 'err') => void>(() => {})
export const useToast = () => useContext(Ctx)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<T[]>([])
  const push = useCallback((msg: string, kind: 'ok' | 'err' = 'ok') => {
    const id = Date.now() + Math.random()
    setItems((x) => [...x, { id, msg, kind }])
    setTimeout(() => setItems((x) => x.filter((i) => i.id !== id)), 4000)
  }, [])
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2" role="status" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} className={`rounded-lg px-4 py-3 text-sm font-bold text-white shadow-lg ${t.kind === 'ok' ? 'bg-navy-900' : 'bg-red-600'}`}>{t.msg}</div>
        ))}
      </div>
    </Ctx.Provider>
  )
}
