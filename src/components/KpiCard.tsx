import { ReactNode, useEffect, useRef, useState } from 'react'

interface KpiCardProps {
  label: string
  value: string
  sub?: string
  icon?: ReactNode
  change?: number
  hero?: boolean
  color?: string
}

export default function KpiCard({ label, value, sub, icon, change, hero, color }: KpiCardProps) {
  const [displayed, setDisplayed] = useState(false)

  useEffect(() => {
    setDisplayed(false)
    const t = setTimeout(() => setDisplayed(true), 50)
    return () => clearTimeout(t)
  }, [value])

  return (
    <div
      className={`rounded-2xl p-4  flex flex-col gap-1.5 ${hero ? 'hero-gradient text-white' : 'bg-white'}`}
      style={!hero && color ? { borderTop: `3px solid ${color}` } : {}}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`text-[11px] font-semibold uppercase tracking-wider leading-tight ${hero ? 'text-blue-100' : 'text-[var(--color-muted)]'}`}>
          {label}
        </span>
        {icon && (
          <span className={`p-1.5 rounded-xl flex-shrink-0 ${hero ? 'bg-white/20' : 'bg-blue-50'}`}>
            {icon}
          </span>
        )}
      </div>

      <div
        className={`text-xl sm:text-2xl font-bold tabnum leading-none animate-countup ${hero ? 'text-white' : 'text-gray-900'}`}
        key={displayed ? 'shown' : 'hidden'}
        style={{ fontFamily: 'var(--font-heading)' }}
      >
        {value}
      </div>

      {(sub || change !== undefined) && (
        <div className="flex items-center gap-2 flex-wrap">
          {change !== undefined && (
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${
              hero
                ? (change >= 0 ? 'bg-white/20 text-white' : 'bg-red-200/30 text-red-100')
                : (change >= 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700')
            }`}>
              {change >= 0 ? '+' : ''}{change.toFixed(1)}%
            </span>
          )}
          {sub && (
            <span className={`text-[11px] leading-tight ${hero ? 'text-blue-100' : 'text-[var(--color-muted)]'}`}>{sub}</span>
          )}
        </div>
      )}
    </div>
  )
}

