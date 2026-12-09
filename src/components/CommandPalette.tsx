import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, LayoutDashboard, BookOpen, ArrowLeftRight, Users, Wallet, TrendingUp, ArrowRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAppStore } from '@/store/appStore'
import { BUSINESSES } from '@/config/businesses'
import type { BusinessId } from '@/types'

interface CommandItem {
  id: string
  label: string
  hint?: string
  icon: React.ReactNode
  action: () => void
}

interface Props { open: boolean; onClose: () => void }

export default function CommandPalette({ open, onClose }: Props) {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()
  const { setSelectedBusiness, vendors, customers } = useAppStore()
  const inputRef = useRef<HTMLInputElement>(null)

  // Keyboard shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); onClose(); }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [onClose])

  useEffect(() => {
    if (open) { setQuery(''); setTimeout(() => inputRef.current?.focus(), 50) }
  }, [open])

  const pages: CommandItem[] = [
    { id:'dash', label:'Dashboard', icon:<LayoutDashboard size={15}/>, action:()=>{navigate('/');onClose()} },
    { id:'am',   label:'Account Master', icon:<BookOpen size={15}/>, action:()=>{navigate('/account-master');onClose()} },
    { id:'tx',   label:'Transaction', icon:<ArrowLeftRight size={15}/>, action:()=>{navigate('/transaction');onClose()} },
    { id:'sal',  label:'Salary', icon:<Users size={15}/>, action:()=>{navigate('/salary');onClose()} },
    { id:'pc',   label:'Petty Cash', icon:<Wallet size={15}/>, action:()=>{navigate('/petty-cash');onClose()} },
    { id:'pl',   label:'P&L', icon:<TrendingUp size={15}/>, action:()=>{navigate('/pl');onClose()} },
  ]

  const bizItems: CommandItem[] = BUSINESSES.map(b => ({
    id: 'biz-' + b.id,
    label: 'Switch to ' + b.name,
    hint: b.id,
    icon: <span className="w-5 h-5 rounded-md flex items-center justify-center text-[10px] font-black text-white flex-shrink-0"
      style={{ background: b.accent }}>{b.name.slice(0,2).toUpperCase()}</span>,
    action: () => { setSelectedBusiness(b.id as BusinessId); onClose() },
  }))

  const dataItems: CommandItem[] = [
    ...vendors.slice(0, 20).map(v => ({
      id: 'vnd-' + v.id, label: v.name, hint: 'Vendor',
      icon: <span className="text-[var(--color-muted)] text-xs">V</span>,
      action: () => { navigate('/account-master/vendors'); onClose() },
    })),
    ...customers.slice(0, 20).map(c => ({
      id: 'cust-' + c.id, label: c.name, hint: 'Customer',
      icon: <span className="text-[var(--color-muted)] text-xs">C</span>,
      action: () => { navigate('/account-master/customers'); onClose() },
    })),
  ]

  const all = [...pages, ...bizItems, ...dataItems]
  const q   = query.toLowerCase().trim()
  const filtered = q ? all.filter(item => item.label.toLowerCase().includes(q) || item.hint?.toLowerCase().includes(q)) : pages

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[200] flex items-start justify-center pt-[12vh] px-4"
          style={{ background: 'rgba(15,23,42,0.5)', backdropFilter: 'blur(6px)' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          onClick={e => { if (e.target === e.currentTarget) onClose() }}
        >
          <motion.div
            className="w-full max-w-lg bg-[var(--color-surface)] border border-[var(--color-border)] rounded-[var(--radius-xl)] shadow-[var(--shadow-modal)] overflow-hidden"
            initial={{ y: -20, opacity: 0, scale: 0.97 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: -10, opacity: 0, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 500, damping: 36 }}
          >
            {/* Input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--color-border)]">
              <Search size={16} className="text-[var(--color-muted)] flex-shrink-0" />
              <input
                ref={inputRef}
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search pages, businesses, vendors, customers…"
                className="flex-1 bg-transparent text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:outline-none"
                onKeyDown={e => { if (e.key === 'Escape') onClose() }}
              />
              <kbd className="text-[11px] text-[var(--color-muted)] bg-[var(--color-border)] px-1.5 py-0.5 rounded">esc</kbd>
            </div>

            {/* Results */}
            <div className="max-h-72 overflow-y-auto py-2">
              {filtered.length === 0 ? (
                <div className="px-4 py-6 text-center text-sm text-[var(--color-muted)]">No results for "{query}"</div>
              ) : (
                filtered.map(item => (
                  <button key={item.id} onClick={item.action}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-[var(--color-text)]
                      hover:bg-[var(--color-page-bg)] transition-colors text-left"
                  >
                    <span className="flex-shrink-0 w-5 flex items-center justify-center text-[var(--color-muted)]">{item.icon}</span>
                    <span className="flex-1 font-medium">{item.label}</span>
                    {item.hint && <span className="text-[11px] text-[var(--color-muted)] bg-[var(--color-border)] px-1.5 py-0.5 rounded">{item.hint}</span>}
                    <ArrowRight size={13} className="text-[var(--color-muted)]" />
                  </button>
                ))
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
