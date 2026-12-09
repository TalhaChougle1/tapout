import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useAppStore, useFilteredData } from '@/store/appStore'
import { useToast } from '@/components/Toast'
import DataTable from '@/components/Table'
import Modal from '@/components/Modal'
import { inr, fmtDate } from '@/utils/format'
import type { Receipt } from '@/types'
import { BUSINESSES } from '@/config/businesses'

export default function ReceiptTab() {
  const { receipts, sales } = useFilteredData()
  const { addReceipt, updateReceipt, deleteReceipt, selectedBusinessId, selectedBranchId } = useAppStore()
  const { toast } = useToast()
  const bizId = selectedBusinessId === 'all' ? 'tapout' : selectedBusinessId

  const [open,      setOpen]      = useState(false)
  const [editing,   setEditing]   = useState<Receipt | null>(null)
  const [saleId,    setSaleId]    = useState('')
  const [amount,    setAmount]    = useState('')
  const [mode,      setMode]      = useState('UPI')
  const [reference, setReference] = useState('')

  const unpaidSales     = sales.filter(s => s.status !== 'Paid')
  const selectedSale    = unpaidSales.find(s => s.id === saleId)

  const openAdd = () => {
    setEditing(null); setSaleId(''); setAmount(''); setMode('UPI'); setReference('')
    setOpen(true)
  }

  const openEdit = (r: Receipt) => {
    setEditing(r); setSaleId(r.saleId); setAmount(String(r.amount)); setMode(r.mode); setReference(r.reference ?? '')
    setOpen(true)
  }

  const handleSave = () => {
    if (!saleId || !amount) { toast('Fill all fields', 'error'); return }
    const branchId = selectedBranchId === 'all' ? (BUSINESSES.find(b => b.id === bizId)?.branches[0].id ?? '') : selectedBranchId

    if (editing) {
      updateReceipt({ ...editing, saleId, invoiceNo: selectedSale?.invoiceNo ?? editing.invoiceNo, customerName: selectedSale?.customerName ?? editing.customerName, amount: Number(amount), mode: mode as Receipt['mode'], reference })
      toast('Receipt updated')
    } else {
      addReceipt({
        id: 'r-' + Date.now(),
        businessId: bizId as 'tapout' | 'urbanthread' | 'fuelnutrition',
        branchId,
        date: new Date().toISOString().slice(0, 10),
        saleId, invoiceNo: selectedSale?.invoiceNo ?? '',
        customerName: selectedSale?.customerName ?? '',
        amount: Number(amount),
        mode: mode as Receipt['mode'],
        reference,
      })
      toast('Receipt recorded — invoice updated')
    }
    setOpen(false)
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)] active:scale-95 transition-all">
          <Plus size={16} /> Record Receipt
        </button>
      </div>

      <DataTable
        data={receipts as unknown[]}
        csvFilename="receipts.csv"
        columns={[
          { key: 'invoiceNo',    header: 'Invoice', primary: true },
          { key: 'date',         header: 'Date',     render: r => fmtDate((r as Receipt).date) },
          { key: 'customerName', header: 'Customer' },
          { key: 'amount',       header: 'Amount',   render: r => <span className="tabnum font-semibold text-emerald-600">{inr((r as Receipt).amount)}</span> },
          { key: 'mode',         header: 'Mode' },
          { key: 'reference',    header: 'Reference', render: r => (r as Receipt).reference ?? '—' },
          {
            key: '_actions', header: '', sortable: false,
            render: r => (
              <div className="flex gap-1">
                <button onClick={() => openEdit(r as Receipt)} className="p-1.5 text-[var(--color-muted)] hover:text-blue-600 rounded-lg"><Pencil size={14} /></button>
                <button onClick={() => { deleteReceipt((r as Receipt).id); toast('Deleted', 'info') }} className="p-1.5 text-[var(--color-muted)] hover:text-red-500 rounded-lg"><Trash2 size={14} /></button>
              </div>
            ),
          },
        ]}
      />

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Receipt' : 'Record Receipt'}>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Invoice</label>
            <select value={saleId} onChange={e => { setSaleId(e.target.value); setAmount(String(unpaidSales.find(s => s.id === e.target.value)?.total ?? '')) }}
              className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30">
              <option value="">Choose invoice…</option>
              {unpaidSales.map(s => <option key={s.id} value={s.id}>{s.invoiceNo} — {s.customerName} — Balance: {inr(s.total - s.paidAmount)}</option>)}
            </select>
          </div>

          {selectedSale && (
            <div className="bg-blue-50 rounded-xl p-3 text-sm">
              <div className="font-semibold text-blue-800">{selectedSale.invoiceNo}</div>
              <div className="text-blue-600 text-xs mt-0.5">Total: {inr(selectedSale.total)} · Balance: {inr(selectedSale.total - selectedSale.paidAmount)}</div>
            </div>
          )}

          <div>
            <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Amount Received (₹)</label>
            <input type="number" value={amount} onChange={e => setAmount(e.target.value)}
              className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm tabnum focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30" />
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Payment Mode</label>
            <select value={mode} onChange={e => setMode(e.target.value)}
              className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm focus:outline-none">
              {['Cash', 'UPI', 'Bank', 'Cheque'].map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Reference / UTR</label>
            <input value={reference} onChange={e => setReference(e.target.value)}
              className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30" />
          </div>

          <div className="flex gap-3 pt-1">
            <button onClick={() => setOpen(false)} className="flex-1 py-2.5 text-sm text-[var(--color-text-2)] border border-[var(--color-border)] rounded-xl hover:bg-gray-50">Cancel</button>
            <button onClick={handleSave} className="flex-1 py-2.5 text-sm font-semibold bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)]">
              {editing ? 'Save Changes' : 'Save Receipt'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}


