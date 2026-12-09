/**
 * LiveFormClock — read-only chip shown at the top of every form.
 * Shows a live ticking clock labelled "Entry time (auto)".
 * Tooltip explains it's set at save time, not form-open time.
 */
import { useEffect, useState } from 'react'
import { Lock, Clock } from 'lucide-react'
import { format } from 'date-fns'

export default function LiveFormClock() {
  const [t, setT] = useState('')

  useEffect(() => {
    const tick = () => {
      const ist = new Date(Date.now() + 5.5 * 3600 * 1000)
      setT(format(ist, 'dd MMM yyyy, hh:mm:ss aa') + ' IST')
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])

  return (
    <div className="group relative mb-4 flex items-center gap-2 px-3 py-2 bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-xl w-fit">
      <Lock size={12} className="text-[var(--color-muted)] flex-shrink-0"/>
      <span className="text-xs text-[var(--color-muted)]">Entry time (auto):</span>
      <span className="tabnum text-xs font-semibold text-[var(--color-brand)]">{t}</span>

      {/* Tooltip */}
      <div className="absolute bottom-full left-0 mb-1.5 z-50 hidden group-hover:block pointer-events-none">
        <div className="bg-[#0F172A] text-white text-xs rounded-xl px-3 py-2 shadow-xl whitespace-nowrap flex items-center gap-2">
          <Clock size={11}/>
          Set automatically when you press Save — cannot be changed.
        </div>
      </div>
    </div>
  )
}
