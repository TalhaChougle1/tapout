import { useState } from 'react'
import { Routes, Route, NavLink, useNavigate } from 'react-router-dom'
import PageHeader from '@/components/PageHeader'
import LedgerTab from './LedgerTab'
import VendorsTab from './VendorsTab'
import CustomersTab from './CustomersTab'
import BankAccountsTab from './BankAccountsTab'
import VendorDetail from './VendorDetail'

const TABS = [
  { label: 'Ledger Accounts', path: '' },
  { label: 'Vendors', path: 'vendors' },
  { label: 'Customers', path: 'customers' },
  { label: 'Bank Accounts', path: 'bank-accounts' },
]

export default function AccountMasterPage() {
  return (
    <div>
      <PageHeader title="Account Master" />
      <div className="flex gap-2 mb-6 border-b border-gray-200 overflow-x-auto">
        {TABS.map(tab => (
          <NavLink
            key={tab.path}
            to={`/account-master${tab.path ? '/' + tab.path : ''}`}
            end={!tab.path}
            className={({ isActive }) =>
              `px-4 py-2.5 text-sm font-semibold whitespace-nowrap border-b-2 transition-colors -mb-px ${
                isActive ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'
              }`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </div>
      <Routes>
        <Route index element={<LedgerTab />} />
        <Route path="vendors" element={<VendorsTab />} />
        <Route path="vendors/:vendorId" element={<VendorDetail />} />
        <Route path="customers" element={<CustomersTab />} />
        <Route path="bank-accounts" element={<BankAccountsTab />} />
      </Routes>
    </div>
  )
}
