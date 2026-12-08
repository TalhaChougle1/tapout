import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useAppStore, useFilteredData } from '@/store/appStore'
import { useToast } from '@/components/Toast'
import DataTable from '@/components/Table'
import Modal from '@/components/Modal'
import StatusChip from '@/components/StatusChip'
import { inr, fmtDate } from '@/utils/format'
import type { Receipt } from '@/types'
import { BUSINESSES } from '@/config/businesses'

export default function ReceiptTab() {
  const { receipts, sales } = useFilteredData()
  const { addReceipt, selectedBusinessId, selectedBranchId } = useAppStore()
  const { toast } = useToast()
  const bizId = selectedBusinessId === 'all' ? 'tapout' : selectedBusinessId
  const [open, setOpen] = useState(false)
  const [saleId, setSaleId] = useState('')
  const [amount, setAmount] = useState('')
  const [mode, setMode] = useState('UPI')
  const [reference, setReference] = useState('')

  const unpaidSales = sales.filter(s => s.status !== 'Paid')
  const selectedSale = unpaidSales.find(s => s.id === saleId)

  const handleSave = () => {
    if (!saleId || !amount) { toast('Fill all fields', 'error'); return }
    const branchId = selectedBranchId === 'all' ? (BUSINESSES.find(b => b.id === bizId)?.branches[0].id ?? '') : selectedBranchId
    addReceipt({
      id: 'r-' + Date.now(),
      businessId: bizId as 'tapout'|'urbanthread'|'fuelnutrition',
      branchId,
      date: new Date().toISOString().slice(0, 10),
      saleId, invoiceNo: selectedSale?.invoiceNo ?? '',
      customerName: selectedSale?.customerName ?? '',
      amount: Number(amount),
      mode: mode as Receipt['mode'],
      reference,
    })
    toast('Receipt recorded — invoice status updated')
    setOpen(false); setSaleId(''); setAmount(''); setReference('')
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={() => setOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700">
          <Plus size={16} /> Record Receipt
        </button>
      </div>
      <DataTable
        data={receipts as unknown[]}
        csvFilename="receipts.csv"
        columns={[
          { key: 'date', header: 'Date', render: r => fmtDate((r as Receipt).date) },
          { key: 'invoiceNo', header: 'Invoice No.' },
          { key: 'customerName', header: 'Customer' },
          { key: 'amount', header: 'Amount', render: r => <span className="tabnum font-semibold text-emerald-600">{inr((r as Receipt).amount)}</span> },
          { key: 'mode', header: 'Mode' },
          { key: 'reference', header: 'Reference', render: r => (r as Receipt).reference ?? '—' },
        ]}
      />
      <Modal open={open} onClose={() => setOpen(false)} title="Record Receipt">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Select Invoice</label>
            <select value={saleId} onChange={e => { setSaleId(e.target.value); setAmount(String(unpaidSales.find(s => s.id === e.target.value)?.total ?? '')) }}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200">
              <option value="">Choose invoice...</option>
              {unpaidSales.map(s => <option key={s.id} value={s.id}>{s.invoiceNo} — {s.customerName} — Balance: {inr(s.total - s.paidAmount)}</option>)}
            </select>
          </div>
          {selectedSale && (
            <div className="bg-blue-50 rounded-lg p-3 text-sm">
              <div className="font-semibold text-blue-800">{selectedSale.invoiceNo}</div>
              <div className="text-blue-600">Total: {inr(selectedSale.total)} · Paid: {inr(selectedSale.paidAmount)} · Balance: {inr(selectedSale.total - selectedSale.paidAmount)}</div>
            </div>
          )}
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Amount Received (₹)</label>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm tabnum focus:outline-none focus:ring-2 focus:ring-blue-200" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Payment Mode</label>
            <select value={mode} onChange={e => setMode(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              {['Cash', 'UPI', 'Bank', 'Cheque'].map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Reference / UTR (optional)</label>
            <input value={reference} onChange={e => setReference(e.target.value)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
            <button onClick={handleSave} className="px-4 py-2 text-sm font-semibold bg-blue-600 text-white rounded-xl hover:bg-blue-700">Save Receipt</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

