import { motion } from 'framer-motion'
import { inr } from '@/utils/format'

interface FunnelStep {
  label: string
  value: number
  color?: string
}

interface FunnelBarsProps {
  steps: FunnelStep[]
}

export default function FunnelBars({ steps }: FunnelBarsProps) {
  const max = Math.max(...steps.map(s => s.value), 1)
  const colors = ['#00AEEF', '#10B981', '#6366F1', '#F59E0B']

  return (
    <div className="flex items-end gap-2 h-32">
      {steps.map((step, i) => {
        const pct = step.value / max
        const color = step.color ?? colors[i % colors.length]
        return (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <span className="text-[10px] font-semibold tabnum text-[var(--color-text-2)]">
              {Math.round(pct * 100)}%
            </span>
            <div className="w-full relative" style={{ height: '80px' }}>
              {/* Background track */}
              <div className="absolute inset-x-0 bottom-0 bg-[var(--color-border)] rounded-t-md" style={{ height: '80px' }} />
              {/* Fill */}
              <motion.div
                className="absolute inset-x-0 bottom-0 rounded-t-md"
                style={{ background: color }}
                initial={{ height: 0 }}
                animate={{ height: `${pct * 80}px` }}
                transition={{ delay: i * 0.1, duration: 0.6, ease: 'easeOut' }}
              />
            </div>
            <span className="text-[10px] text-[var(--color-muted)] text-center leading-tight">{step.label}</span>
          </div>
        )
      })}
    </div>
  )
}
