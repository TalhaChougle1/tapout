import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, BookOpen, ArrowLeftRight, Users,
  Wallet, TrendingUp, Settings, RotateCcw, ChevronDown, Menu, X
} from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import { BUSINESSES } from '@/config/businesses'
import Logo from './Logo'
import type { BusinessId } from '@/types'
import { useToast } from './Toast'

const NAV = [
  { label: 'Dashboard',         icon: LayoutDashboard, to: '/' },
  { label: 'Account Master',    icon: BookOpen,         to: '/account-master' },
  { label: 'Transaction',       icon: ArrowLeftRight,   to: '/transaction' },
  { label: 'Salary',            icon: Users,            to: '/salary' },
  { label: 'Outlet Petty Cash', icon: Wallet,           to: '/petty-cash' },
  { label: 'P&L',               icon: TrendingUp,       to: '/pl' },
]

// ─── Business + Branch switchers ─────────────────────────────────────────────
function BusinessSwitcher({ onSelect }: { onSelect?: () => void }) {
  const { selectedBusinessId, selectedBranchId, setSelectedBusiness, setSelectedBranch } = useAppStore()
  const [bizOpen, setBizOpen]       = useState(false)
  const [branchOpen, setBranchOpen] = useState(false)

  const currentBiz    = selectedBusinessId === 'all' ? null : BUSINESSES.find(b => b.id === selectedBusinessId)
  const branches      = currentBiz ? currentBiz.branches : []
  const currentBranch = selectedBranchId === 'all' ? null : branches.find(b => b.id === selectedBranchId)

  const badgeStyle = currentBiz
    ? { background: currentBiz.accent, color: currentBiz.accentText }
    : { background: '#3B82F6', color: 'white' }

  return (
    <div className="px-3 py-3 border-b border-white/10 space-y-2">
      {/* ── Business dropdown ── */}
      <div className="relative">
        <button
          onClick={() => { setBizOpen(o => !o); setBranchOpen(false) }}
          className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 transition-colors text-white"
        >
          <div className="flex items-center gap-2 min-w-0">
            <span className="flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black" style={badgeStyle}>
              {currentBiz ? currentBiz.name.slice(0, 2).toUpperCase() : 'GR'}
            </span>
            <span className="text-sm font-semibold truncate">
              {currentBiz ? currentBiz.name : 'All Businesses'}
            </span>
          </div>
          <ChevronDown size={14} className={`flex-shrink-0 transition-transform duration-200 ${bizOpen ? 'rotate-180' : ''}`} />
        </button>

        {bizOpen && (
          <div className="absolute left-0 right-0 top-full mt-1 z-50 bg-gray-900 border border-white/10 rounded-xl shadow-xl overflow-hidden">
            {/* All businesses */}
            <button
              onClick={() => { setSelectedBusiness('all'); setBizOpen(false); onSelect?.() }}
              className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm text-left hover:bg-white/10 transition-colors
                ${selectedBusinessId === 'all' ? 'bg-white/10 font-semibold text-white' : 'text-gray-300'}`}
            >
              <span className="w-7 h-7 rounded-lg bg-blue-500 flex items-center justify-center text-xs font-black text-white flex-shrink-0">GR</span>
              All Businesses
            </button>
            {BUSINESSES.map(b => (
              <button
                key={b.id}
                onClick={() => { setSelectedBusiness(b.id as BusinessId); setBizOpen(false); onSelect?.() }}
                className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm text-left hover:bg-white/10 transition-colors
                  ${selectedBusinessId === b.id ? 'bg-white/10 font-semibold text-white' : 'text-gray-300'}`}
              >
                <span className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black flex-shrink-0"
                  style={{ background: b.accent, color: b.accentText }}>
                  {b.name.slice(0, 2).toUpperCase()}
                </span>
                {b.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ── Branch dropdown (only when a specific business selected) ── */}
      {currentBiz && (
        <div className="relative">
          <button
            onClick={() => { setBranchOpen(o => !o); setBizOpen(false) }}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors text-white"
          >
            <span className="text-xs text-gray-300 truncate">
              {currentBranch ? currentBranch.name : 'All Branches'}
            </span>
            <ChevronDown size={12} className={`flex-shrink-0 text-gray-400 transition-transform duration-200 ${branchOpen ? 'rotate-180' : ''}`} />
          </button>

          {branchOpen && (
            <div className="absolute left-0 right-0 top-full mt-1 z-50 bg-gray-900 border border-white/10 rounded-xl shadow-xl overflow-hidden">
              <button
                onClick={() => { setSelectedBranch('all'); setBranchOpen(false); onSelect?.() }}
                className={`w-full text-left px-3 py-2 text-xs hover:bg-white/10 transition-colors
                  ${selectedBranchId === 'all' ? 'text-white font-semibold' : 'text-gray-400'}`}
              >All Branches</button>
              {branches.map(br => (
                <button
                  key={br.id}
                  onClick={() => { setSelectedBranch(br.id); setBranchOpen(false); onSelect?.() }}
                  className={`w-full text-left px-3 py-2 text-xs hover:bg-white/10 transition-colors
                    ${selectedBranchId === br.id ? 'text-white font-semibold' : 'text-gray-400'}`}
                >{br.name}</button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// ─── Shared sidebar content ───────────────────────────────────────────────────
function SidebarContent({ onNavClick }: { onNavClick?: () => void }) {
  const { resetToSeed } = useAppStore()
  const { toast } = useToast()

  return (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-4 py-4 border-b border-white/10 flex-shrink-0">
        <div className="bg-black rounded-xl p-3 inline-flex">
          <Logo size="md" />
        </div>
      </div>

      {/* Switchers */}
      <BusinessSwitcher onSelect={onNavClick} />

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {NAV.map(({ label, icon: Icon, to }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={onNavClick}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-[#00AEEF] text-white shadow'
                  : 'text-gray-300 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon size={18} className="flex-shrink-0" />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="border-t border-white/10 px-3 py-4 space-y-1 flex-shrink-0">
        <NavLink
          to="/settings"
          onClick={onNavClick}
          className={({ isActive }) =>
            `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors
              ${isActive ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'}`
          }
        >
          <Settings size={15} /> Settings
        </NavLink>
        <button
          onClick={() => { resetToSeed(); toast('Demo data has been reset.', 'info') }}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-gray-500 hover:text-gray-300 hover:bg-white/5 transition-colors"
        >
          <RotateCcw size={15} /> Reset demo data
        </button>
        <div className="text-center text-xs text-gray-600 pt-1">Tapout Fitness Accounts</div>
      </div>
    </div>
  )
}

// ─── Main exported component ──────────────────────────────────────────────────
export default function Sidebar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { selectedBusinessId, selectedBranchId } = useAppStore()

  const currentBiz    = selectedBusinessId === 'all' ? null : BUSINESSES.find(b => b.id === selectedBusinessId)
  const branches      = currentBiz ? currentBiz.branches : []
  const currentBranch = selectedBranchId === 'all' ? null : branches.find(b => b.id === selectedBranchId)

  const bizLabel = currentBiz
    ? (currentBranch ? `${currentBiz.name} · ${currentBranch.name}` : currentBiz.name)
    : 'All Businesses'

  return (
    <>
      {/* ── Mobile top bar ── */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-30 flex items-center justify-between sidebar-gradient px-4 py-2.5 border-b border-white/10">
        <div className="flex items-center gap-3 min-w-0">
          <div className="bg-black rounded-lg p-1.5 flex-shrink-0">
            <Logo size="sm" />
          </div>
          <span className="text-white text-xs font-medium truncate">{bizLabel}</span>
        </div>
        <button
          onClick={() => setMobileOpen(true)}
          className="p-2 rounded-xl text-gray-300 hover:text-white hover:bg-white/10 flex-shrink-0"
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>
      </div>

      {/* ── Mobile drawer overlay ── */}
      {mobileOpen && (
        <div
          className="md:hidden fixed inset-0 z-40 bg-black/50"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* ── Mobile drawer ── */}
      <div
        className={`md:hidden fixed top-0 left-0 bottom-0 z-50 w-72 sidebar-gradient flex flex-col
          transition-transform duration-300 ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 flex-shrink-0">
          <div className="bg-black rounded-lg p-1.5">
            <Logo size="sm" />
          </div>
          <button onClick={() => setMobileOpen(false)} className="p-2 text-gray-400 hover:text-white rounded-xl">
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto">
          {/* Skip the logo section in SidebarContent since we have it in the drawer header */}
          <BusinessSwitcher onSelect={() => setMobileOpen(false)} />
          <nav className="py-4 px-3 space-y-1">
            {NAV.map(({ label, icon: Icon, to }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-all duration-150 ${
                    isActive ? 'bg-[#00AEEF] text-white shadow' : 'text-gray-300 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon size={18} className="flex-shrink-0" />
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
        <div className="border-t border-white/10 px-3 py-4 space-y-1 flex-shrink-0">
          <NavLink
            to="/settings"
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors
                ${isActive ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'}`
            }
          >
            <Settings size={15} /> Settings
          </NavLink>
          <button
            onClick={() => {
              useAppStore.getState().resetToSeed()
              setMobileOpen(false)
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium text-gray-500 hover:text-gray-300 hover:bg-white/5 transition-colors"
          >
            <RotateCcw size={15} /> Reset demo data
          </button>
          <div className="text-center text-xs text-gray-600 pt-1">Tapout Fitness Accounts</div>
        </div>
      </div>

      {/* ── Desktop sidebar ── */}
      <aside className="hidden md:flex flex-col w-56 sidebar-gradient min-h-screen flex-shrink-0">
        <SidebarContent />
      </aside>
    </>
  )
}
