import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'
import './Toast.css'

interface ToastItem { id: number; message: string; tone: 'default' | 'success' | 'danger' }
interface ToastApi { show: (message: string, tone?: ToastItem['tone']) => void }

const Ctx = createContext<ToastApi>({ show: () => {} })

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const seq = useRef(0)
  const show = useCallback((message: string, tone: ToastItem['tone'] = 'default') => {
    const id = ++seq.current
    setItems((xs) => [...xs, { id, message, tone }])
    setTimeout(() => setItems((xs) => xs.filter((x) => x.id !== id)), 3200)
  }, [])
  const api = useMemo(() => ({ show }), [show])
  return (
    <Ctx.Provider value={api}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {items.map((i) => (
          <div key={i.id} className={`toast toast--${i.tone}`}>{i.message}</div>
        ))}
      </div>
    </Ctx.Provider>
  )
}

/** const toast = useToast(); toast.show('Saved'); toast.show('Oops', 'danger') */
export const useToast = (): ToastApi => useContext(Ctx)
