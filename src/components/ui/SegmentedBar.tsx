import { motion } from 'framer-motion'
import { inr } from '@/utils/format'

interface Segment {
  label: string
  value: number
  color: string
}

interface SegmentedBarProps {
  segments: Segment[]
  total?: number
}

export default function SegmentedBar({ segments, total }: SegmentedBarProps) {
  const t = total ?? segments.reduce((s, x) => s + x.value, 0)

  return (
    <div className="space-y-2">
      {/* Bar */}
      <div className="flex h-3 rounded-full overflow-hidden gap-0.5">
        {segments.map((seg, i) => {
          const pct = t > 0 ? (seg.value / t) * 100 : 0
          return (
            <motion.div
              key={i}
              className="h-full rounded-full"
              style={{ background: seg.color, flexBasis: `${pct}%` }}
              initial={{ scaleX: 0, transformOrigin: 'left' }}
              animate={{ scaleX: 1 }}
              transition={{ delay: i * 0.08, duration: 0.5, ease: 'easeOut' }}
            />
          )
        })}
      </div>

      {/* Legend rows */}
      <div className="space-y-1.5 mt-3">
        {segments.map((seg, i) => {
          const pct = t > 0 ? ((seg.value / t) * 100).toFixed(1) : '0.0'
          return (
            <div key={i} className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: seg.color }} />
                <span className="text-xs text-[var(--color-text-2)] truncate">{seg.label}</span>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span className="text-xs tabnum font-semibold text-[var(--color-text)]">{inr(seg.value)}</span>
                <span className="text-[11px] text-[var(--color-muted)] w-10 text-right">{pct}%</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
