import { lazy, Suspense } from 'react'
import { NavLink, Routes, Route } from 'react-router-dom'
import TopBar from '@/components/TopBar'

const SalesTab             = lazy(() => import('./SalesTab'))
const ReceiptTab           = lazy(() => import('./ReceiptTab'))
const CreditSheetTab       = lazy(() => import('./CreditSheetTab'))
const InflowTab            = lazy(() => import('./InflowTab'))
const OutflowTab           = lazy(() => import('./OutflowTab'))
const BankReconciliationTab = lazy(() => import('./BankReconciliationTab'))

const TABS = [
  { label: 'Sales',               path: '' },
  { label: 'Receipt',             path: 'receipt' },
  { label: 'Credit Sheet',        path: 'credit-sheet' },
  { label: 'Inflow',              path: 'inflow' },
  { label: 'Outflow',             path: 'outflow' },
  { label: 'Bank Reconciliation', path: 'bank-reconciliation' },
]

function Skeleton() {
  return <div className="space-y-3">{[...Array(5)].map((_,i)=><div key={i} className="h-12 skeleton rounded-xl"/>)}</div>
}

export default function TransactionPage() {
  return (
    <div>
      <TopBar title="Transaction" subtitle="Sales, receipts, inflow, outflow and reconciliation" />

      <div className="flex gap-1 overflow-x-auto pb-1 mb-5 border-b border-[var(--color-border)]">
        {TABS.map(tab => (
          <NavLink
            key={tab.path}
            to={`/transaction${tab.path ? '/' + tab.path : ''}`}
            end={!tab.path}
            className={({ isActive }) =>
              `px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors -mb-px
                ${isActive
                  ? 'border-[var(--color-brand)] text-[var(--color-brand)]'
                  : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-text)]'
                }`
            }
          >{tab.label}</NavLink>
        ))}
      </div>

      <Suspense fallback={<Skeleton />}>
        <Routes>
          <Route index                       element={<SalesTab />} />
          <Route path="receipt"              element={<ReceiptTab />} />
          <Route path="credit-sheet"         element={<CreditSheetTab />} />
          <Route path="inflow"               element={<InflowTab />} />
          <Route path="outflow"              element={<OutflowTab />} />
          <Route path="bank-reconciliation"  element={<BankReconciliationTab />} />
        </Routes>
      </Suspense>
    </div>
  )
}
