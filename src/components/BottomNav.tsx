import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LayoutDashboard, BookOpen, ArrowLeftRight, Users, Wallet, TrendingUp } from 'lucide-react'

const TABS = [
  { label: 'Dashboard', icon: LayoutDashboard, to: '/'              },
  { label: 'Accounts',  icon: BookOpen,         to: '/account-master'},
  { label: 'Txn',       icon: ArrowLeftRight,   to: '/transaction'  },
  { label: 'Salary',    icon: Users,            to: '/salary'       },
  { label: 'Cash',      icon: Wallet,           to: '/petty-cash'   },
  { label: 'P&L',       icon: TrendingUp,       to: '/pl'           },
]

export default function BottomNav() {
  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30
      bg-[var(--color-surface)]/95 backdrop-blur-md border-t border-[var(--color-border)]
      flex items-center safe-bottom">
      {TABS.map(({ label, icon: Icon, to }) => (
        <NavLink key={to} to={to} end={to === '/'}
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center gap-0.5 py-2 min-h-[52px] justify-center transition-colors
              ${isActive ? 'text-[var(--color-brand)]' : 'text-[var(--color-muted)]'}`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span layoutId="bottom-pill"
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-[var(--color-brand)]"
                  transition={{ type: 'spring', stiffness: 500, damping: 40 }}
                />
              )}
              <Icon size={20} />
              <span className="text-[10px] font-medium leading-tight">{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  )
}
