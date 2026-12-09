import { motion } from 'framer-motion'
import { TrendingUp, TrendingDown } from 'lucide-react'

interface DeltaPillProps {
  value: number   // positive = up, negative = down
  suffix?: string
  size?: 'sm' | 'md'
  invertColor?: boolean  // set true when down is "good" (e.g. expenses)
}

export default function DeltaPill({ value, suffix = '%', size = 'sm', invertColor = false }: DeltaPillProps) {
  const isPositive = value >= 0
  const isGood     = invertColor ? !isPositive : isPositive

  const bg    = isGood ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                       : 'bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-300'
  const Icon  = isPositive ? TrendingUp : TrendingDown
  const label = `${isPositive ? '+' : ''}${value.toFixed(1)}${suffix}`

  return (
    <motion.span
      className={`inline-flex items-center gap-0.5 font-semibold rounded-full px-2 py-0.5
        ${size === 'sm' ? 'text-[11px]' : 'text-xs'} ${bg}`}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
    >
      <Icon size={size === 'sm' ? 10 : 12} />
      {label}
    </motion.span>
  )
}
