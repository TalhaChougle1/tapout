import { ReactNode, useEffect, useRef, useState } from 'react'

interface KpiCardProps {
  label: string
  value: string
  sub?: string
  icon?: ReactNode
  change?: number // percent change, positive = good
  hero?: boolean
  color?: string
}

export default function KpiCard({ label, value, sub, icon, change, hero, color }: KpiCardProps) {
  const [displayed, setDisplayed] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setDisplayed(false)
    const t = setTimeout(() => setDisplayed(true), 50)
    return () => clearTimeout(t)
  }, [value])

  return (
    <div
      ref={ref}
      className={`rounded-2xl p-5 card-shadow flex flex-col gap-2 ${
        hero ? 'hero-gradient text-white' : 'bg-white'
      }`}
      style={!hero && color ? { borderTop: `3px solid ${color}` } : {}}
    >
      <div className="flex items-center justify-between">
        <span className={`text-xs font-semibold uppercase tracking-widest ${hero ? 'text-blue-100' : 'text-gray-500'}`}>
          {label}
        </span>
        {icon && (
          <span className={`p-2 rounded-xl ${hero ? 'bg-white/20' : 'bg-blue-50'}`}>
            {icon}
          </span>
        )}
      </div>
      <div className={`text-2xl font-bold tabnum animate-countup ${hero ? 'text-white' : 'text-gray-900'}`}
        key={displayed ? 'shown' : 'hidden'}
        style={{ fontFamily: 'var(--font-heading)' }}
      >
        {value}
      </div>
      {(sub || change !== undefined) && (
        <div className="flex items-center gap-2">
          {change !== undefined && (
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
              hero
                ? (change >= 0 ? 'bg-white/20 text-white' : 'bg-red-200/30 text-red-100')
                : (change >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700')
            }`}>
              {change >= 0 ? '+' : ''}{change.toFixed(1)}%
            </span>
          )}
          {sub && (
            <span className={`text-xs ${hero ? 'text-blue-100' : 'text-gray-400'}`}>{sub}</span>
          )}
        </div>
      )}
    </div>
  )
}
