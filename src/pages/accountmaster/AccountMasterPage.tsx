import { lazy, Suspense } from 'react'
import { NavLink, Routes, Route } from 'react-router-dom'
import { motion } from 'framer-motion'
import TopBar from '@/components/TopBar'

const LedgerTab      = lazy(() => import('./LedgerTab'))
const VendorsTab     = lazy(() => import('./VendorsTab'))
const CustomersTab   = lazy(() => import('./CustomersTab'))
const BankAccountsTab = lazy(() => import('./BankAccountsTab'))
const VendorDetail   = lazy(() => import('./VendorDetail'))

const TABS = [
  { label: 'Ledger Accounts', path: '' },
  { label: 'Vendors',         path: 'vendors' },
  { label: 'Customers',       path: 'customers' },
  { label: 'Bank Accounts',   path: 'bank-accounts' },
]

function TabSkeleton() {
  return <div className="space-y-3">{[...Array(5)].map((_,i)=><div key={i} className="h-12 skeleton rounded-xl"/>)}</div>
}

export default function AccountMasterPage() {
  return (
    <div>
      <TopBar title="Account Master" subtitle="Ledger accounts, vendors, customers and bank accounts" />

      <div className="flex gap-1 overflow-x-auto pb-1 mb-5 border-b border-[var(--color-border)]">
        {TABS.map(tab => (
          <NavLink
            key={tab.path}
            to={`/account-master${tab.path ? '/' + tab.path : ''}`}
            end={!tab.path}
            className={({ isActive }) =>
              `px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors -mb-px relative
                ${isActive
                  ? 'border-[var(--color-brand)] text-[var(--color-brand)]'
                  : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-text)]'
                }`
            }
          >{tab.label}</NavLink>
        ))}
      </div>

      <Suspense fallback={<TabSkeleton />}>
        <Routes>
          <Route index                    element={<LedgerTab />} />
          <Route path="vendors"           element={<VendorsTab />} />
          <Route path="vendors/:vendorId" element={<VendorDetail />} />
          <Route path="customers"         element={<CustomersTab />} />
          <Route path="bank-accounts"     element={<BankAccountsTab />} />
        </Routes>
      </Suspense>
    </div>
  )
}
