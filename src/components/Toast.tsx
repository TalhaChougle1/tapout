import { createContext, useCallback, useContext, useState, ReactNode } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle, XCircle, Info, AlertTriangle, X } from 'lucide-react'
import { useAppStore } from '@/store/appStore'

type ToastType = 'success' | 'error' | 'info' | 'warning'

interface ToastMessage {
  id: string
  type: ToastType
  message: string
  undoId?: string    // references UndoAction.id in store
}

interface ToastCtx { toast: (msg: string, type?: ToastType, undoId?: string) => void }

const Ctx = createContext<ToastCtx>({ toast: () => {} })
export function useToast() { return useContext(Ctx) }

const ICONS = { success: CheckCircle, error: XCircle, info: Info, warning: AlertTriangle }
const BG    = {
  success: 'bg-emerald-600',
  error:   'bg-red-600',
  info:    'bg-[var(--color-brand-dark)]',
  warning: 'bg-amber-500',
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([])
  const { undoStack, popUndo } = useAppStore()

  const toast = useCallback((message: string, type: ToastType = 'success', undoId?: string) => {
    const id = Math.random().toString(36).slice(2)
    setToasts(t => [...t, { id, type, message, undoId }])
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), undoId ? 6000 : 3500)
  }, [])

  const dismiss = (id: string) => setToasts(t => t.filter(x => x.id !== id))

  const handleUndo = (toast: ToastMessage) => {
    if (!toast.undoId) return
    const action = undoStack.find(u => u.id === toast.undoId)
    if (action) { action.undo(); popUndo(toast.undoId) }
    dismiss(toast.id)
  }

  return (
    <Ctx.Provider value={{ toast }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[200] flex flex-col gap-2 pointer-events-none max-w-sm w-[calc(100vw-2rem)] sm:w-auto">
        <AnimatePresence>
          {toasts.map(t => {
            const Icon = ICONS[t.type]
            const hasUndo = !!t.undoId && undoStack.some(u => u.id === t.undoId)
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, x: 48, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 48, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl shadow-xl text-white text-sm ${BG[t.type]}`}
              >
                <Icon size={16} className="flex-shrink-0" />
                <span className="flex-1 font-medium">{t.message}</span>
                {hasUndo && (
                  <button
                    onClick={() => handleUndo(t)}
                    className="text-white/90 font-bold text-xs underline underline-offset-2 hover:text-white flex-shrink-0"
                  >Undo</button>
                )}
                <button onClick={() => dismiss(t.id)} className="p-0.5 opacity-70 hover:opacity-100 flex-shrink-0">
                  <X size={14} />
                </button>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>

      {/* Mobile bottom safe-area padding */}
      <div className="md:hidden h-20" aria-hidden />
    </Ctx.Provider>
  )
}
