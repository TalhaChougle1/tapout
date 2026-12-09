import { useState, useRef, useEffect } from 'react'
import { ChevronDown } from 'lucide-react'
import { AnimatePresence, motion } from 'framer-motion'
import { useAppStore } from '@/store/appStore'
import { DATE_RANGE_OPTIONS } from '@/utils/dateRange'

export default function DateRangeFilter() {
  const { dateRangeOption, customDateRange, setDateRange } = useAppStore()
  const [open, setOpen] = useState(false)
  const [customFrom, setCustomFrom] = useState(customDateRange.from)
  const [customTo,   setCustomTo]   = useState(customDateRange.to)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [open])

  const handleOption = (opt: string) => {
    if (opt !== 'Custom') { setDateRange(opt); setOpen(false) }
  }
  const applyCustom = () => { setDateRange('Custom', { from: customFrom, to: customTo }); setOpen(false) }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-3 py-2 border border-[var(--color-border)] rounded-xl text-xs font-medium
          text-[var(--color-text-2)] hover:bg-[var(--color-border)] transition-colors whitespace-nowrap bg-[var(--color-surface)]"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-brand)]" />
        {dateRangeOption}
        <ChevronDown size={12} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="absolute right-0 top-full mt-1.5 z-30 bg-[var(--color-surface)] border border-[var(--color-border)]
              rounded-[var(--radius-md)] shadow-[var(--shadow-modal)] p-2 min-w-[180px]
              w-[calc(100vw-2rem)] max-w-xs sm:w-auto"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 500, damping: 36 }}
          >
            {DATE_RANGE_OPTIONS.map(opt => (
              <button key={opt} onClick={() => handleOption(opt)}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors
                  ${dateRangeOption === opt
                    ? 'bg-[var(--color-brand)]/10 text-[var(--color-brand)] font-semibold'
                    : 'text-[var(--color-text)] hover:bg-[var(--color-page-bg)]'
                  }`}
              >
                {opt}
              </button>
            ))}
            {/* Custom date inputs */}
            {(open) && (
              <div className="border-t border-[var(--color-border)] mt-2 pt-2 space-y-2 px-1">
                <div>
                  <label className="text-[11px] text-[var(--color-muted)] block mb-1">From</label>
                  <input type="date" value={customFrom} onChange={e => setCustomFrom(e.target.value)}
                    className="w-full border border-[var(--color-border)] rounded-lg px-2 py-1.5 text-sm
                      bg-[var(--color-surface)] text-[var(--color-text)] focus:outline-none focus:ring-1 focus:ring-[var(--color-brand)]" />
                </div>
                <div>
                  <label className="text-[11px] text-[var(--color-muted)] block mb-1">To</label>
                  <input type="date" value={customTo} onChange={e => setCustomTo(e.target.value)}
                    className="w-full border border-[var(--color-border)] rounded-lg px-2 py-1.5 text-sm
                      bg-[var(--color-surface)] text-[var(--color-text)] focus:outline-none focus:ring-1 focus:ring-[var(--color-brand)]" />
                </div>
                <button onClick={applyCustom}
                  className="w-full py-1.5 bg-[var(--color-brand)] text-white text-sm font-medium rounded-lg hover:bg-[var(--color-brand-dark)] transition-colors">
                  Apply
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
