import { inrFormatter, kFormatter } from '@/utils/chartHelpers'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import { inr, fmtDate } from '@/utils/format'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import DataTable from '@/components/Table'
import type { Outflow } from '@/types'

const AGING = [
  { label: '0–30 days', days: [0, 30] },
  { label: '31–60 days', days: [31, 60] },
  { label: '61–90 days', days: [61, 90] },
  { label: '90+ days', days: [91, Infinity] },
]

function daysDiff(dateStr: string) {
  const diff = (new Date().getTime() - new Date(dateStr).getTime()) / 86400000
  return Math.floor(diff)
}

export default function VendorDetail() {
  const { vendorId } = useParams()
  const navigate = useNavigate()
  const store = useAppStore()
  const vendor = store.vendors.find(v => v.id === vendorId)
  if (!vendor) return <div className="p-8 text-gray-400">Vendor not found.</div>

  const txHistory = store.outflows.filter(o => o.vendorId === vendorId)

  // Aging buckets based on transaction dates
  const aging = AGING.map(({ label, days: [min, max] }) => ({
    label,
    amount: txHistory.filter(tx => {
      const d = daysDiff(tx.date)
      return d >= min && d <= max
    }).reduce((s, x) => s + x.amount, 0),
  }))

  const monthlySpend = (() => {
    const map: Record<string, number> = {}
    txHistory.forEach(tx => {
      const m = tx.date.slice(0, 7)
      map[m] = (map[m] ?? 0) + tx.amount
    })
    return Object.entries(map).sort().map(([month, amount]) => ({ month: month.slice(5) + '/' + month.slice(2, 4), amount }))
  })()

  return (
    <div className="max-w-4xl">
      <button onClick={() => navigate('/account-master/vendors')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 mb-6">
        <ArrowLeft size={15} /> Back to Vendors
      </button>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        {/* Profile */}
        <div className="bg-white rounded-2xl p-5 card-shadow">
          <h2 className="text-lg font-bold text-gray-800 mb-4" style={{ fontFamily: 'var(--font-heading)' }}>{vendor.name}</h2>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            {[
              ['Category', vendor.category], ['GSTIN', vendor.gstin], ['PAN', vendor.pan],
              ['Contact', vendor.contact], ['Email', vendor.email], ['Payment Terms', `${vendor.paymentTerms} days`],
              ['Bank', vendor.bankName], ['A/C No.', vendor.accountNo], ['IFSC', vendor.ifsc],
            ].map(([k, v]) => (
              <div key={k}><dt className="text-xs text-gray-400">{k}</dt><dd className="font-medium text-gray-700">{v}</dd></div>
            ))}
            <div className="col-span-2"><dt className="text-xs text-gray-400">Address</dt><dd className="font-medium text-gray-700">{vendor.address}</dd></div>
          </dl>
        </div>

        {/* Outstanding + Aging */}
        <div className="bg-white rounded-2xl p-5 card-shadow">
          <div className="mb-4">
            <div className="text-xs text-gray-400 mb-1">Outstanding Balance</div>
            <div className="text-3xl font-bold text-red-600 tabnum" style={{ fontFamily: 'var(--font-heading)' }}>{inr(vendor.outstandingBalance)}</div>
          </div>
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Aging</div>
          <div className="space-y-2">
            {aging.map(({ label, amount }) => (
              <div key={label} className="flex justify-between items-center">
                <span className="text-xs text-gray-600">{label}</span>
                <span className="text-xs font-semibold tabnum text-gray-800">{inr(amount)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Monthly spend chart */}
      <div className="bg-white rounded-2xl p-5 card-shadow mb-6">
        <h3 className="text-sm font-bold text-gray-700 mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Monthly Payments</h3>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={monthlySpend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F0F4FF" />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
            <Tooltip formatter={inrFormatter} />
            <Bar dataKey="amount" fill="#00AEEF" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Transaction history */}
      <div className="bg-white rounded-2xl p-5 card-shadow">
        <h3 className="text-sm font-bold text-gray-700 mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Transaction History</h3>
        <DataTable
          data={txHistory as unknown[]}
          csvFilename={`vendor-${vendorId}-history.csv`}
          columns={[
            { key: 'date', header: 'Date', render: r => fmtDate((r as Outflow).date) },
            { key: 'description', header: 'Description' },
            { key: 'category', header: 'Category' },
            { key: 'mode', header: 'Mode' },
            { key: 'amount', header: 'Amount', render: r => <span className="tabnum font-semibold text-red-600">{inr((r as Outflow).amount)}</span> },
          ]}
        />
      </div>
    </div>
  )
}


