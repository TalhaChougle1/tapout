import { AlertTriangle } from 'lucide-react'
import Modal from './Modal'

interface ConfirmDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: () => void
  title: string
  message: string
  confirmLabel?: string
  danger?: boolean
}

export default function ConfirmDialog({
  open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', danger = false,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <div className="space-y-4">
        <div className="flex gap-3">
          <span className={`p-2 rounded-xl flex-shrink-0 ${danger ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-600'}`}>
            <AlertTriangle size={20} />
          </span>
          <p className="text-sm text-[var(--color-text-2)] leading-relaxed">{message}</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 text-sm font-medium text-[var(--color-text-2)] border border-[var(--color-border)] rounded-xl hover:bg-[var(--color-border)] transition-colors"
          >Cancel</button>
          <button
            onClick={() => { onConfirm(); onClose() }}
            className={`flex-1 py-2.5 text-sm font-semibold text-white rounded-xl transition-colors active:scale-[0.98]
              ${danger ? 'bg-red-600 hover:bg-red-700' : 'bg-[var(--color-brand)] hover:bg-[var(--color-brand-dark)]'}`}
          >{confirmLabel}</button>
        </div>
      </div>
    </Modal>
  )
}
