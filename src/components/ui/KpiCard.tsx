import { ReactNode, useEffect, useRef, useState } from 'react'
import { motion, useSpring, useTransform, useMotionValue } from 'framer-motion'
import Card from './Card'
import DeltaPill from './DeltaPill'
import Sparkline from './Sparkline'
import { MOTION } from '@/styles/tokens'

interface KpiCardProps {
  label: string
  value: number | string
  format?: (v: number) => string
  delta?: number
  caption?: string
  icon?: ReactNode
  color?: string
  hero?: boolean
  sparkData?: number[]
  invertDelta?: boolean
  delay?: number
}

function AnimatedNumber({ value, format }: { value: number; format: (v: number) => string }) {
  const motionVal = useMotionValue(value)
  const spring    = useSpring(motionVal, { stiffness: 180, damping: 28 })
  const [display, setDisplay] = useState(format(value))

  useEffect(() => {
    if (typeof value === 'number') motionVal.set(value)
  }, [value, motionVal])

  useEffect(() => {
    return spring.on('change', v => setDisplay(format(Math.round(v))))
  }, [spring, format])

  return <span className="tabnum">{display}</span>
}

export default function KpiCard({
  label, value, format = v => v.toLocaleString('en-IN'), delta, caption,
  icon, color, hero, sparkData, invertDelta, delay = 0,
}: KpiCardProps) {
  const numericValue = typeof value === 'number' ? value : 0
  const displayValue = typeof value === 'string' ? value : format(value)
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  return (
    <motion.div
      {...MOTION.stagger(delay)}
      transition={{ ...MOTION.stagger(delay).transition, type: 'spring', stiffness: 260, damping: 26 }}
    >
      <Card
        hover
        className={`relative overflow-hidden h-full ${hero ? 'hero-gradient text-white' : ''}`}
        style={!hero && color ? { borderTop: `3px solid ${color}` } : {}}
      >
        {/* Top row */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <span className={`text-[11px] font-semibold uppercase tracking-wider leading-tight
            ${hero ? 'text-blue-100' : 'text-[var(--color-muted)]'}`}>
            {label}
          </span>
          {icon && (
            <span className={`p-1.5 rounded-xl flex-shrink-0 ${hero ? 'bg-white/20' : 'bg-blue-50 dark:bg-blue-950'}`}>
              {icon}
            </span>
          )}
        </div>

        {/* Value */}
        <div className={`text-[22px] sm:text-2xl font-bold leading-none mb-1.5
          ${hero ? 'text-white' : 'text-[var(--color-text)]'}`}
          style={{ fontFamily: 'var(--font-heading)' }}
        >
          {typeof value === 'string'
            ? <span className="tabnum">{value}</span>
            : prefersReduced
              ? <span className="tabnum">{format(value)}</span>
              : <AnimatedNumber value={value} format={format} />
          }
        </div>

        {/* Delta + caption */}
        <div className="flex items-center gap-2 flex-wrap min-h-[20px]">
          {delta !== undefined && (
            <DeltaPill value={delta} invertColor={invertDelta} />
          )}
          {caption && (
            <span className={`text-[11px] leading-tight ${hero ? 'text-blue-100' : 'text-[var(--color-muted)]'}`}>
              {caption}
            </span>
          )}
        </div>

        {/* Sparkline */}
        {sparkData && sparkData.length > 1 && (
          <div className="absolute bottom-0 right-0 opacity-60 pointer-events-none">
            <Sparkline
              data={sparkData}
              color={hero ? 'rgba(255,255,255,0.8)' : (color ?? 'var(--color-brand)')}
              width={88}
              height={40}
            />
          </div>
        )}
      </Card>
    </motion.div>
  )
}
