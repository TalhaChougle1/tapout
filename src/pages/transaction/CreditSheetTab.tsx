import { useState } from 'react'
import { useAppStore, useFilteredData } from '@/store/appStore'
import { useToast } from '@/components/Toast'
import { inr, fmtDate } from '@/utils/format'
import StatusChip from '@/components/StatusChip'
import Modal from '@/components/Modal'
import type { Sale } from '@/types'
import { BUSINESSES } from '@/config/businesses'

export default function CreditSheetTab() {
  const { sales } = useFilteredData()
  const { addReceipt, selectedBusinessId, selectedBranchId } = useAppStore()
  const { toast } = useToast()
  const bizId = selectedBusinessId === 'all' ? 'tapout' : selectedBusinessId

  const outstanding = sales.filter(s => s.status !== 'Paid')
  const [payModal, setPayModal] = useState<Sale | null>(null)
  const [amount,   setAmount]   = useState('')
  const [mode,     setMode]     = useState('UPI')

  const isOverdue = (sale: Sale) => {
    const diff = (new Date().getTime() - new Date(sale.date).getTime()) / 86400000
    return diff > 30
  }

  const handlePay = () => {
    if (!payModal || !amount) { toast('Enter amount', 'error'); return }
    const branchId = selectedBranchId === 'all' ? (BUSINESSES.find(b => b.id === bizId)?.branches[0].id ?? '') : selectedBranchId
    addReceipt({
      id: 'r-' + Date.now(),
      businessId: bizId as 'tapout' | 'urbanthread' | 'fuelnutrition',
      branchId,
      date: new Date().toISOString().slice(0, 10),
      saleId: payModal.id, invoiceNo: payModal.invoiceNo,
      customerName: payModal.customerName,
      amount: Number(amount), mode: mode as 'Cash' | 'UPI' | 'Bank' | 'Cheque',
    })
    toast('Payment recorded')
    setPayModal(null); setAmount('')
  }

  const totalOutstanding = outstanding.reduce((s, x) => s + (x.total - x.paidAmount), 0)
  const overdueAmount    = outstanding.filter(isOverdue).reduce((s, x) => s + (x.total - x.paidAmount), 0)

  return (
    <div>
      {/* KPI summary */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-5">
        <div className="card p-4 ">
          <div className="text-xs text-gray-400">Total Outstanding</div>
          <div className="text-xl font-bold tabnum text-red-600 mt-1">{inr(totalOutstanding)}</div>
        </div>
        <div className="card p-4 ">
          <div className="text-xs text-gray-400">Overdue (&gt;30 days)</div>
          <div className="text-xl font-bold tabnum text-orange-600 mt-1">{inr(overdueAmount)}</div>
        </div>
        <div className="card p-4  col-span-2 md:col-span-1">
          <div className="text-xs text-gray-400">Open Invoices</div>
          <div className="text-xl font-bold tabnum mt-1">{outstanding.length}</div>
        </div>
      </div>

      {/* Mobile card list */}
      <div className="md:hidden flex flex-col gap-2">
        {outstanding.length === 0 ? (
          <div className="text-center text-[var(--color-muted)] text-sm py-8">No outstanding balances</div>
        ) : outstanding.map(s => (
          <div key={s.id} className={`card border px-4 py-3  ${isOverdue(s) ? 'border-red-200' : 'border-[var(--color-border)]'}`}>
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <div className="font-semibold text-[var(--color-text)] text-sm">{s.customerName}</div>
                <div className="text-xs text-gray-400">{s.invoiceNo} · {fmtDate(s.date)}</div>
              </div>
              <StatusChip status={s.status} />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs text-gray-400">Balance Due</div>
                <div className="font-bold tabnum text-red-600">{inr(s.total - s.paidAmount)}</div>
              </div>
              {isOverdue(s) && <div className="text-xs text-red-600 font-semibold">OVERDUE</div>}
              <button onClick={() => { setPayModal(s); setAmount(String(s.total - s.paidAmount)) }}
                className="px-3 py-1.5 bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)]">
                Pay
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table */}
      <div className="hidden md:block card overflow-hidden ">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-[var(--color-page-bg)] border-b">
                <th className="px-4 py-3 text-left font-semibold text-gray-600">Customer</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600">Invoice</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600">Date</th>
                <th className="px-4 py-3 text-right font-semibold text-gray-600">Balance Due</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {outstanding.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No outstanding balances</td></tr>
              )}
              {outstanding.map(s => (
                <tr key={s.id} className={`border-b border-gray-50 ${isOverdue(s) ? 'bg-red-50/40' : ''}`}>
                  <td className="px-4 py-3 font-medium">{s.customerName}</td>
                  <td className="px-4 py-3 text-blue-600 font-medium">{s.invoiceNo}</td>
                  <td className={`px-4 py-3 text-sm ${isOverdue(s) ? 'text-red-600 font-semibold' : 'text-[var(--color-muted)]'}`}>
                    {fmtDate(s.date)}{isOverdue(s) ? ' — OVERDUE' : ''}
                  </td>
                  <td className="px-4 py-3 text-right tabnum font-semibold text-red-600">{inr(s.total - s.paidAmount)}</td>
                  <td className="px-4 py-3"><StatusChip status={s.status} /></td>
                  <td className="px-4 py-3">
                    <button onClick={() => { setPayModal(s); setAmount(String(s.total - s.paidAmount)) }}
                      className="text-xs font-semibold text-blue-600 hover:underline">Record Payment</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={!!payModal} onClose={() => setPayModal(null)} title="Record Payment">
        {payModal && (
          <div className="space-y-4">
            <div className="bg-blue-50 rounded-xl p-3 text-sm">
              <div className="font-semibold text-blue-800">{payModal.invoiceNo} — {payModal.customerName}</div>
              <div className="text-blue-600 text-xs mt-0.5">Balance Due: {inr(payModal.total - payModal.paidAmount)}</div>
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Amount (₹)</label>
              <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
                className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm tabnum focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30" />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Mode</label>
              <select value={mode} onChange={e => setMode(e.target.value)}
                className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm focus:outline-none">
                {['Cash', 'UPI', 'Bank', 'Cheque'].map(m => <option key={m}>{m}</option>)}
              </select>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setPayModal(null)} className="flex-1 py-2.5 text-sm text-[var(--color-text-2)] border border-[var(--color-border)] rounded-xl hover:bg-gray-50">Cancel</button>
              <button onClick={handlePay} className="flex-1 py-2.5 text-sm font-semibold bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)]">Save</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}


