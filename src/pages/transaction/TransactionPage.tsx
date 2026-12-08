import { NavLink, Routes, Route } from 'react-router-dom'
import PageHeader from '@/components/PageHeader'
import SalesTab from './SalesTab'
import ReceiptTab from './ReceiptTab'
import CreditSheetTab from './CreditSheetTab'
import InflowTab from './InflowTab'
import OutflowTab from './OutflowTab'
import BankReconciliationTab from './BankReconciliationTab'

const TABS = [
  { label: 'Sales', path: '' },
  { label: 'Receipt', path: 'receipt' },
  { label: 'Credit Sheet', path: 'credit-sheet' },
  { label: 'Inflow', path: 'inflow' },
  { label: 'Outflow', path: 'outflow' },
  { label: 'Bank Reconciliation', path: 'bank-reconciliation' },
]

export default function TransactionPage() {
  return (
    <div>
      <PageHeader title="Transaction" />
      <div className="flex gap-1 mb-6 border-b border-gray-200 overflow-x-auto">
        {TABS.map(tab => (
          <NavLink
            key={tab.path}
            to={`/transaction${tab.path ? '/' + tab.path : ''}`}
            end={!tab.path}
            className={({ isActive }) =>
              `px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors -mb-px ${isActive ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </div>
      <Routes>
        <Route index element={<SalesTab />} />
        <Route path="receipt" element={<ReceiptTab />} />
        <Route path="credit-sheet" element={<CreditSheetTab />} />
        <Route path="inflow" element={<InflowTab />} />
        <Route path="outflow" element={<OutflowTab />} />
        <Route path="bank-reconciliation" element={<BankReconciliationTab />} />
      </Routes>
    </div>
  )
}
