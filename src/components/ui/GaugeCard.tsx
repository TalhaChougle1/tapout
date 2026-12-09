import { motion } from 'framer-motion'
import Card from './Card'
import { inr } from '@/utils/format'

interface GaugeCardProps {
  label: string
  used: number
  total: number
  color?: string
  caption?: string
}

export default function GaugeCard({ label, used, total, color = '#00AEEF', caption }: GaugeCardProps) {
  const pct = total > 0 ? Math.min(1, used / total) : 0
  const r = 52
  const cx = 70, cy = 70
  const startAngle = -200   // degrees
  const sweepAngle = 220    // degrees
  const toRad = (d: number) => (d * Math.PI) / 180
  const arcPath = (a1: number, a2: number, fill: boolean) => {
    const x1 = cx + r * Math.cos(toRad(a1))
    const y1 = cy + r * Math.sin(toRad(a1))
    const x2 = cx + r * Math.cos(toRad(a2))
    const y2 = cy + r * Math.sin(toRad(a2))
    const large = Math.abs(a2 - a1) > 180 ? 1 : 0
    return fill
      ? `M${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2}`
      : `M${x1} ${y1} A${r} ${r} 0 ${large} 1 ${x2} ${y2}`
  }

  const bgPath   = arcPath(startAngle, startAngle + sweepAngle, false)
  const fillEnd  = startAngle + sweepAngle * pct
  const fillPath = pct > 0 ? arcPath(startAngle, fillEnd, false) : ''

  return (
    <Card className="flex flex-col items-center justify-center text-center gap-2">
      <svg width={140} height={90} viewBox="0 0 140 90">
        <path d={bgPath} stroke="var(--color-border)" strokeWidth={10} fill="none" strokeLinecap="round" />
        {fillPath && (
          <motion.path
            d={fillPath}
            stroke={color}
            strokeWidth={10}
            fill="none"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1, ease: 'easeOut' }}
          />
        )}
        <text x={cx} y={cy + 10} textAnchor="middle" fontFamily="var(--font-heading)" fontSize={18} fontWeight={700} fill="var(--color-text)">
          {Math.round(pct * 100)}%
        </text>
      </svg>
      <div>
        <div className="text-xs font-semibold text-[var(--color-text-2)] uppercase tracking-wide">{label}</div>
        {caption && <div className="text-[11px] text-[var(--color-muted)] mt-0.5">{caption}</div>}
      </div>
      <div className="text-sm font-bold tabnum text-[var(--color-text)]">{inr(used)} <span className="font-normal text-[var(--color-muted)]">/ {inr(total)}</span></div>
    </Card>
  )
}
