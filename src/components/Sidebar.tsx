import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  LayoutDashboard, BookOpen, ArrowLeftRight, Users, Wallet, TrendingUp,
  Settings, RotateCcw, ChevronDown, Menu, X, ChevronLeft, ChevronRight,
  HelpCircle, Shield,
} from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import { BUSINESSES } from '@/config/businesses'
import Logo from './Logo'
import type { BusinessId } from '@/types'
import { useToast } from './Toast'

const NAV = [
  { label: 'Dashboard',         icon: LayoutDashboard, to: '/'              },
  { label: 'Account Master',    icon: BookOpen,         to: '/account-master'},
  { label: 'Transaction',       icon: ArrowLeftRight,   to: '/transaction'  },
  { label: 'Salary',            icon: Users,            to: '/salary'       },
  { label: 'Petty Cash',        icon: Wallet,           to: '/petty-cash'   },
  { label: 'P&L',               icon: TrendingUp,       to: '/pl'           },
]

function BusinessSwitcher({ collapsed }: { collapsed: boolean }) {
  const { selectedBusinessId, selectedBranchId, setSelectedBusiness, setSelectedBranch } = useAppStore()
  const [bizOpen,    setBizOpen]    = useState(false)
  const [branchOpen, setBranchOpen] = useState(false)

  const currentBiz    = selectedBusinessId === 'all' ? null : BUSINESSES.find(b => b.id === selectedBusinessId)
  const branches      = currentBiz ? currentBiz.branches : []
  const currentBranch = selectedBranchId === 'all' ? null : branches.find(b => b.id === selectedBranchId)
  const badgeStyle    = currentBiz ? { background: currentBiz.accent, color: currentBiz.accentText } : { background: '#3B82F6', color: 'white' }

  return (
    <div className="px-3 py-3 border-b border-[var(--sidebar-border)]">
      {/* Business */}
      <div className="relative">
        <button
          onClick={() => { setBizOpen(o => !o); setBranchOpen(false) }}
          className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-xl hover:bg-[var(--sidebar-active-bg)] transition-colors
            ${collapsed ? 'justify-center' : 'justify-between'}`}
          title={collapsed ? (currentBiz?.name ?? 'All Businesses') : undefined}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center text-xs font-black" style={badgeStyle}>
              {currentBiz ? currentBiz.name.slice(0, 2).toUpperCase() : 'GR'}
            </span>
            {!collapsed && (
              <span className="text-sm font-semibold text-[var(--sidebar-text)] truncate">
                {currentBiz?.name ?? 'All Businesses'}
              </span>
            )}
          </div>
          {!collapsed && <ChevronDown size={14} className={`flex-shrink-0 text-[var(--color-muted)] transition-transform ${bizOpen ? 'rotate-180' : ''}`} />}
        </button>

        <AnimatePresence>
          {bizOpen && (
            <motion.div
              className="absolute left-0 right-0 top-full mt-1 z-50 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl shadow-[var(--shadow-modal)] overflow-hidden"
              initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
              transition={{ type: 'spring', stiffness: 500, damping: 36 }}
            >
              {[{ id: 'all', name: 'All Businesses', shortCode: 'GR', style: { background: '#3B82F6', color: 'white' } },
                ...BUSINESSES.map(b => ({ id: b.id, name: b.name, shortCode: b.name.slice(0,2).toUpperCase(), style: { background: b.accent, color: b.accentText } }))
              ].map(item => (
                <button key={item.id}
                  onClick={() => { setSelectedBusiness(item.id as BusinessId | 'all'); setBizOpen(false) }}
                  className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm text-left hover:bg-[var(--color-page-bg)] transition-colors
                    ${selectedBusinessId === item.id ? 'font-semibold text-[var(--color-brand)]' : 'text-[var(--color-text)]'}`}
                >
                  <span className="w-6 h-6 rounded-lg flex-shrink-0 flex items-center justify-center text-[11px] font-black" style={item.style}>
                    {item.shortCode}
                  </span>
                  {item.name}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Branch (only when a business is selected and not collapsed) */}
      {currentBiz && !collapsed && (
        <div className="relative mt-1">
          <button
            onClick={() => { setBranchOpen(o => !o); setBizOpen(false) }}
            className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl hover:bg-[var(--sidebar-active-bg)] transition-colors"
          >
            <span className="text-xs text-[var(--color-muted)] truncate">
              {currentBranch?.name ?? 'All Branches'}
            </span>
            <ChevronDown size={12} className={`flex-shrink-0 text-[var(--color-muted)] transition-transform ${branchOpen ? 'rotate-180' : ''}`} />
          </button>
          <AnimatePresence>
            {branchOpen && (
              <motion.div
                className="absolute left-0 right-0 top-full mt-1 z-50 bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl shadow-[var(--shadow-modal)] overflow-hidden"
                initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                transition={{ type: 'spring', stiffness: 500, damping: 36 }}
              >
                <button onClick={() => { setSelectedBranch('all'); setBranchOpen(false) }}
                  className={`w-full text-left px-3 py-2 text-xs hover:bg-[var(--color-page-bg)] transition-colors
                    ${selectedBranchId === 'all' ? 'font-semibold text-[var(--color-brand)]' : 'text-[var(--color-text)]'}`}>
                  All Branches
                </button>
                {branches.map(br => (
                  <button key={br.id} onClick={() => { setSelectedBranch(br.id); setBranchOpen(false) }}
                    className={`w-full text-left px-3 py-2 text-xs hover:bg-[var(--color-page-bg)] transition-colors
                      ${selectedBranchId === br.id ? 'font-semibold text-[var(--color-brand)]' : 'text-[var(--color-text)]'}`}>
                    {br.name}
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  )
}

function NavItem({ to, icon: Icon, label, collapsed }: { to: string; icon: React.ComponentType<{ size?: number; className?: string }>; label: string; collapsed: boolean }) {
  return (
    <NavLink to={to} end={to === '/'}
      className={({ isActive }) =>
        `relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-150 group
          ${collapsed ? 'justify-center' : ''}
          ${isActive
            ? 'bg-[var(--sidebar-active-bg)] text-[var(--sidebar-active)] font-semibold'
            : 'text-[var(--sidebar-text)] hover:bg-[var(--sidebar-active-bg)] hover:text-[var(--color-text)]'
          }`
      }
      title={collapsed ? label : undefined}
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <motion.span layoutId="sidebar-pill"
              className="absolute inset-0 bg-[var(--sidebar-active-bg)] rounded-xl"
              style={{ zIndex: -1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 40 }}
            />
          )}
          <Icon size={18} className="flex-shrink-0" />
          {!collapsed && <span className="text-sm">{label}</span>}
        </>
      )}
    </NavLink>
  )
}

function SidebarContent({ collapsed, onClose }: { collapsed: boolean; onClose?: () => void }) {
  const { resetToSeed, toggleDarkMode, darkMode, currentUser } = useAppStore()
  const { toast } = useToast()
  const navigate = useNavigate()

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center ${collapsed ? 'justify-center px-3' : 'px-4'} py-4 border-b border-[var(--sidebar-border)] flex-shrink-0`}>
        <div className="bg-black rounded-xl p-2 inline-flex">
          <Logo size={collapsed ? 'sm' : 'md'} />
        </div>
        {!collapsed && <span className="ml-3 text-xs font-semibold text-[var(--color-muted)] whitespace-nowrap">Accounts</span>}
      </div>

      {/* Business + Branch switcher */}
      <BusinessSwitcher collapsed={collapsed} />

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
        {NAV.map(item => (
          <NavItem key={item.to} {...item} collapsed={collapsed} />
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-[var(--sidebar-border)] px-2 py-3 space-y-0.5 flex-shrink-0">
        {currentUser.role === 'admin' && (
          <NavItem to="/admin" icon={Shield} label="Admin Settings" collapsed={collapsed} />
        )}
        <NavItem to="/settings" icon={Settings} label="Settings" collapsed={collapsed} />
        <button
          onClick={() => { resetToSeed(); toast('Demo data reset.', 'info'); onClose?.() }}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs text-[var(--color-muted)]
            hover:bg-[var(--sidebar-active-bg)] hover:text-[var(--color-text)] transition-colors
            ${collapsed ? 'justify-center' : ''}`}
          title={collapsed ? 'Reset data' : undefined}
        >
          <RotateCcw size={15} className="flex-shrink-0" />
          {!collapsed && 'Reset data'}
        </button>
        {!collapsed && (
          <div className="text-center text-[10px] text-[var(--color-muted)] pt-1">
            Logged in as <span className="font-semibold">{currentUser.name}</span>
          </div>
        )}
      </div>
    </div>
  )
}

export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { sidebarCollapsed, setSidebarCollapsed, selectedBusinessId, selectedBranchId } = useAppStore()

  const currentBiz    = selectedBusinessId === 'all' ? null : BUSINESSES.find(b => b.id === selectedBusinessId)
  const currentBranch = currentBiz?.branches.find(b => b.id === selectedBranchId)
  const contextLabel  = currentBiz ? `${currentBiz.name}${currentBranch ? ' · ' + currentBranch.name : ''}` : 'All Businesses'

  return (
    <>
      {/* ── Mobile top bar ── */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-30 flex items-center gap-3
        bg-[var(--color-surface)]/90 backdrop-blur-md border-b border-[var(--color-border)]
        px-4 py-2.5 safe-top">
        <div className="bg-black rounded-lg p-1.5">
          <Logo size="sm" />
        </div>
        <span className="flex-1 text-xs font-semibold text-[var(--color-text-2)] truncate">{contextLabel}</span>
        <button onClick={() => setMobileOpen(true)}
          className="p-2 rounded-xl text-[var(--color-text-2)] hover:bg-[var(--color-border)] min-w-[44px] min-h-[44px] flex items-center justify-center">
          <Menu size={20} />
        </button>
      </div>

      {/* ── Mobile drawer ── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="md:hidden fixed inset-0 z-40 bg-black/40"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              className="md:hidden fixed top-0 left-0 bottom-0 z-50 w-72 sidebar-surface flex flex-col safe-top"
              initial={{ x: -288 }} animate={{ x: 0 }} exit={{ x: -288 }}
              transition={{ type: 'spring', stiffness: 400, damping: 38 }}
            >
              <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--sidebar-border)]">
                <div className="bg-black rounded-lg p-1.5"><Logo size="sm" /></div>
                <button onClick={() => setMobileOpen(false)}
                  className="p-2 text-[var(--color-muted)] hover:text-[var(--color-text)] rounded-xl min-w-[44px] min-h-[44px] flex items-center justify-center">
                  <X size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto">
                <SidebarContent collapsed={false} onClose={() => setMobileOpen(false)} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Desktop sidebar ── */}
      <motion.aside
        className="hidden md:flex flex-col sidebar-surface flex-shrink-0 h-screen sticky top-0"
        animate={{ width: sidebarCollapsed ? 64 : 224 }}
        transition={{ type: 'spring', stiffness: 500, damping: 42 }}
      >
        {/* Collapse toggle */}
        <button
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="absolute -right-3 top-20 z-10 w-6 h-6 bg-[var(--color-surface)] border border-[var(--color-border)]
            rounded-full flex items-center justify-center text-[var(--color-muted)] hover:text-[var(--color-brand)]
            shadow-sm transition-colors"
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? <ChevronRight size={12} /> : <ChevronLeft size={12} />}
        </button>

        <SidebarContent collapsed={sidebarCollapsed} />
      </motion.aside>
    </>
  )
}
