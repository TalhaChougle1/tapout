import { useState, useEffect } from 'react'
import React from 'react'
import { Bell, Moon, Sun, Command } from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import DateRangeFilter from './DateRangeFilter'
import CommandPalette from './CommandPalette'
import { format } from 'date-fns'

interface TopBarProps {
  title: string
  subtitle?: string
  action?: React.ReactNode
}

/** Live IST clock — updates every second */
function LiveClock() {
  const [t, setT] = useState('')
  useEffect(() => {
    const tick = () => {
      const ist = new Date(Date.now() + 5.5 * 3600 * 1000)
      setT(format(ist, 'dd MMM, hh:mm:ss aa') + ' IST')
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => clearInterval(id)
  }, [])
  return <span className="tabnum text-[11px] text-[var(--color-muted)] hidden lg:inline">{t}</span>
}

export default function TopBar({ title, subtitle, action }: TopBarProps) {
  const { darkMode, toggleDarkMode, currentUser } = useAppStore()
  const [cmdOpen, setCmdOpen] = useState(false)

  return (
    <>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        {/* Title */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-text)] leading-tight"
            style={{ fontFamily: 'var(--font-heading)' }}>
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-[var(--color-muted)] mt-0.5">{subtitle}</p>
          )}
        </div>

        {/* Right cluster */}
        <div className="flex items-center gap-2 flex-wrap">
          {action && <div className="flex-shrink-0">{action}</div>}

          {/* Live clock */}
          <LiveClock />

          {/* Date range */}
          <DateRangeFilter />

          {/* Command palette button */}
          <button
            onClick={() => setCmdOpen(true)}
            className="hidden sm:flex items-center gap-2 px-3 py-2 border border-[var(--color-border)]
              rounded-xl text-xs text-[var(--color-muted)] hover:bg-[var(--color-border)] transition-colors whitespace-nowrap"
            aria-label="Command palette"
          >
            <Command size={13} />
            <kbd className="text-[11px] opacity-60">⌘K</kbd>
          </button>

          {/* Dark mode */}
          <button
            onClick={toggleDarkMode}
            className="p-2 rounded-xl border border-[var(--color-border)] text-[var(--color-muted)]
              hover:bg-[var(--color-border)] transition-colors min-w-[36px] min-h-[36px] flex items-center justify-center"
            aria-label="Toggle dark mode"
          >
            {darkMode ? <Sun size={15} /> : <Moon size={15} />}
          </button>

          {/* Avatar */}
          <div className="w-8 h-8 rounded-full bg-[var(--color-brand)] flex items-center justify-center
            text-white text-xs font-bold flex-shrink-0 cursor-pointer"
            title={currentUser.name}
          >
            {currentUser.name.slice(0, 1).toUpperCase()}
          </div>
        </div>
      </div>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </>
  )
}
