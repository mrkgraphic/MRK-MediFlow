import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react'

type ToastType = 'success' | 'error' | 'info'
interface ToastItem {
  id: number
  type: ToastType
  message: string
}

const ToastContext = createContext<{ push: (type: ToastType, message: string) => void }>({
  push: () => {},
})

export function useToast() {
  return useContext(ToastContext)
}

let seq = 0

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])

  const push = useCallback((type: ToastType, message: string) => {
    const id = ++seq
    setItems((prev) => [...prev, { id, type, message }])
    setTimeout(() => setItems((prev) => prev.filter((t) => t.id !== id)), 3400)
  }, [])

  const icons: Record<ToastType, ReactNode> = {
    success: <CheckCircle2 size={18} className="text-brand-300" />,
    error: <AlertTriangle size={18} className="text-red-500" />,
    info: <Info size={18} className="text-gold-600" />,
  }

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[60] flex w-80 flex-col gap-2">
        {items.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex animate-slideInRight items-start gap-3 rounded-xl border border-surface-border bg-white p-3 shadow-card-hover"
          >
            <span className="mt-0.5">{icons[t.type]}</span>
            <p className="flex-1 text-sm font-medium text-ink-700">{t.message}</p>
            <button
              onClick={() => setItems((prev) => prev.filter((x) => x.id !== t.id))}
              className="text-ink-300 hover:text-ink-500"
              aria-label="Dismiss"
            >
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
