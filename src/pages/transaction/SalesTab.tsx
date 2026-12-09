import { useState } from 'react'
import { Plus, Eye, Printer, Pencil, Trash2 } from 'lucide-react'
import { useAppStore, useFilteredData } from '@/store/appStore'
import { useToast } from '@/components/Toast'
import DataTable from '@/components/Table'
import Modal from '@/components/Modal'
import StatusChip from '@/components/StatusChip'
import { inr, fmtDate } from '@/utils/format'
import type { Sale, SaleLineItem } from '@/types'
import { BUSINESSES, getConfig } from '@/config/businesses'
import Logo from '@/components/Logo'

export default function SalesTab() {
  const { sales } = useFilteredData()
  const { addSale, updateSale, deleteSale, selectedBusinessId, selectedBranchId, customers } = useAppStore()
  const { toast } = useToast()
  const bizId = selectedBusinessId === 'all' ? 'tapout' : selectedBusinessId
  const config = getConfig(bizId)

  const [newOpen,  setNewOpen]  = useState(false)
  const [viewSale, setViewSale] = useState<Sale | null>(null)
  const [editSale, setEditSale] = useState<Sale | null>(null)

  // Form state (shared by new + edit)
  const [gstRate,     setGstRate]     = useState(18)
  const [customerId,  setCustomerId]  = useState('')
  const [items,       setItems]       = useState<{ desc: string; qty: string; rate: string }[]>([{ desc: '', qty: '1', rate: '' }])

  const bizCustomers    = customers.filter(c => c.businessId === bizId)
  const selectedCustomer = bizCustomers.find(c => c.id === customerId)

  const lineItems: SaleLineItem[] = items.map(i => ({
    description: i.desc, qty: Number(i.qty), rate: Number(i.rate), amount: Number(i.qty) * Number(i.rate),
  }))
  const subtotal  = lineItems.reduce((s, l) => s + l.amount, 0)
  const gstAmount = Math.round(subtotal * gstRate / 100)
  const total     = subtotal + gstAmount

  const openNew = () => {
    setEditSale(null)
    setCustomerId('')
    setItems([{ desc: '', qty: '1', rate: '' }])
    setGstRate(18)
    setNewOpen(true)
  }

  const openEdit = (s: Sale) => {
    setEditSale(s)
    setCustomerId(s.customerId)
    setGstRate(s.gstRate)
    setItems(s.lineItems.map(li => ({ desc: li.description, qty: String(li.qty), rate: String(li.rate) })))
    setNewOpen(true)
  }

  const handleSave = () => {
    if (!customerId) { toast('Select a customer', 'error'); return }
    if (items.some(i => !i.desc || !i.rate)) { toast('Fill all line items', 'error'); return }
    const branchId = selectedBranchId === 'all'
      ? (BUSINESSES.find(b => b.id === bizId)?.branches[0].id ?? '') : selectedBranchId
    const prefix   = bizId === 'tapout' ? 'TF' : bizId === 'urbanthread' ? 'UT' : 'FN'

    if (editSale) {
      const paid   = editSale.paidAmount
      const status: 'Paid' | 'Partial' | 'Unpaid' = paid >= total ? 'Paid' : paid > 0 ? 'Partial' : 'Unpaid'
      updateSale({ ...editSale, customerId, customerName: selectedCustomer?.name ?? editSale.customerName, lineItems, subtotal, gstRate, gstAmount, total, status })
      toast('Sale updated')
    } else {
      const count = useAppStore.getState().sales.filter(s => s.businessId === bizId).length + 1
      addSale({
        id: 's-' + Date.now(), businessId: bizId as 'tapout' | 'urbanthread' | 'fuelnutrition', branchId,
        invoiceNo: `${prefix}-NEW-${String(count).padStart(3, '0')}`,
        date: new Date().toISOString().slice(0, 10),
        customerId, customerName: selectedCustomer?.name ?? '',
        lineItems, subtotal, gstRate, gstAmount, total, paidAmount: 0, status: 'Unpaid',
      })
      toast('Sale created')
    }
    setNewOpen(false)
  }

  const handleDelete = (s: Sale) => {
    if (!confirm(`Delete invoice ${s.invoiceNo}? This cannot be undone.`)) return
    deleteSale(s.id)
    toast('Invoice deleted', 'info')
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={openNew}
          className="flex items-center gap-2 px-4 py-2.5 bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)] active:scale-95 transition-all">
          <Plus size={16} /> New Sale
        </button>
      </div>

      <DataTable
        data={sales as unknown[]}
        csvFilename="sales.csv"
        columns={[
          { key: 'invoiceNo',    header: 'Invoice No.', primary: true },
          { key: 'date',         header: 'Date',    render: r => fmtDate((r as Sale).date) },
          { key: 'customerName', header: 'Customer' },
          { key: 'total',        header: 'Amount',  render: r => <span className="tabnum font-semibold">{inr((r as Sale).total)}</span> },
          { key: 'paidAmount',   header: 'Paid',    render: r => <span className="tabnum">{inr((r as Sale).paidAmount)}</span> },
          { key: 'status',       header: 'Status',  render: r => <StatusChip status={(r as Sale).status} /> },
          {
            key: '_actions', header: '', sortable: false,
            render: r => (
              <div className="flex items-center gap-1">
                <button onClick={() => setViewSale(r as Sale)}  className="p-1.5 text-[var(--color-muted)] hover:text-blue-600  rounded-lg" title="View"><Eye    size={14} /></button>
                <button onClick={() => openEdit(r as Sale)}     className="p-1.5 text-[var(--color-muted)] hover:text-blue-600  rounded-lg" title="Edit"><Pencil size={14} /></button>
                <button onClick={() => handleDelete(r as Sale)} className="p-1.5 text-[var(--color-muted)] hover:text-red-500  rounded-lg" title="Delete"><Trash2 size={14} /></button>
              </div>
            ),
          },
        ]}
      />

      {/* New / Edit Sale Modal */}
      <Modal open={newOpen} onClose={() => setNewOpen(false)} title={editSale ? 'Edit Sale' : 'New Sale'} size="lg">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Customer</label>
            <select value={customerId} onChange={e => setCustomerId(e.target.value)}
              className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30">
              <option value="">Select {config.customerLabel}…</option>
              {bizCustomers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-gray-600">{config.saleLineItemLabel}s</label>
              <button onClick={() => setItems(i => [...i, { desc: '', qty: '1', rate: '' }])}
                className="text-xs text-blue-600 font-medium hover:underline">+ Add line</button>
            </div>
            {items.map((item, i) => (
              <div key={i} className="flex gap-2 mb-2 items-center">
                <input placeholder="Description" value={item.desc}
                  onChange={e => setItems(it => it.map((x, j) => j === i ? { ...x, desc: e.target.value } : x))}
                  className="flex-1 min-w-0 border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30" />
                <input placeholder="Qty" type="number" value={item.qty}
                  onChange={e => setItems(it => it.map((x, j) => j === i ? { ...x, qty: e.target.value } : x))}
                  className="w-14 border border-[var(--color-border)] rounded-xl px-2 py-2 text-sm text-center focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30" />
                <input placeholder="Rate" type="number" value={item.rate}
                  onChange={e => setItems(it => it.map((x, j) => j === i ? { ...x, rate: e.target.value } : x))}
                  className="w-20 border border-[var(--color-border)] rounded-xl px-2 py-2 text-sm tabnum focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30" />
                {items.length > 1 && (
                  <button onClick={() => setItems(it => it.filter((_, j) => j !== i))}
                    className="text-red-400 hover:text-red-600 p-1 flex-shrink-0 text-lg leading-none">×</button>
                )}
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <label className="text-xs font-medium text-gray-600">GST %</label>
            <select value={gstRate} onChange={e => setGstRate(Number(e.target.value))}
              className="border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm focus:outline-none">
              {[0, 5, 12, 18, 28].map(r => <option key={r} value={r}>{r}%</option>)}
            </select>
          </div>

          <div className="bg-[var(--color-page-bg)] rounded-xl p-3 text-sm space-y-1">
            <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span className="tabnum">{inr(subtotal)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">GST ({gstRate}%)</span><span className="tabnum">{inr(gstAmount)}</span></div>
            <div className="flex justify-between font-bold border-t pt-1 mt-1"><span>Total</span><span className="tabnum">{inr(total)}</span></div>
          </div>

          <div className="flex gap-3 pt-1">
            <button onClick={() => setNewOpen(false)}
              className="flex-1 py-2.5 text-sm text-[var(--color-text-2)] border border-[var(--color-border)] rounded-xl hover:bg-gray-50">Cancel</button>
            <button onClick={handleSave}
              className="flex-1 py-2.5 text-sm font-semibold bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)]">
              {editSale ? 'Save Changes' : 'Create Sale'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Invoice View Modal */}
      <Modal open={!!viewSale} onClose={() => setViewSale(null)} title="Invoice" size="lg">
        {viewSale && (
          <div>
            <div className="flex items-center justify-between border-b pb-4 mb-4">
              <div className="bg-black rounded-lg p-2"><Logo size="print" /></div>
              <div className="text-right">
                <div className="text-xs text-[var(--color-muted)] uppercase">Invoice</div>
                <div className="text-base font-bold" style={{ fontFamily: 'var(--font-heading)' }}>{viewSale.invoiceNo}</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-4 text-sm">
              <div><div className="text-xs text-gray-400">Customer</div><div className="font-semibold">{viewSale.customerName}</div></div>
              <div><div className="text-xs text-gray-400">Date</div><div className="font-semibold">{fmtDate(viewSale.date)}</div></div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm mb-4 min-w-[320px]">
                <thead><tr className="border-b text-[var(--color-muted)] text-xs">
                  <th className="text-left pb-2">Description</th>
                  <th className="text-right pb-2">Qty</th>
                  <th className="text-right pb-2">Rate</th>
                  <th className="text-right pb-2">Amount</th>
                </tr></thead>
                <tbody>
                  {viewSale.lineItems.map((li, i) => (
                    <tr key={i} className="border-b border-gray-50">
                      <td className="py-2">{li.description}</td>
                      <td className="py-2 text-right tabnum">{li.qty}</td>
                      <td className="py-2 text-right tabnum">{inr(li.rate)}</td>
                      <td className="py-2 text-right tabnum font-medium">{inr(li.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="text-sm space-y-1 max-w-xs ml-auto">
              <div className="flex justify-between"><span className="text-gray-500">Subtotal</span><span className="tabnum">{inr(viewSale.subtotal)}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">GST ({viewSale.gstRate}%)</span><span className="tabnum">{inr(viewSale.gstAmount)}</span></div>
              <div className="flex justify-between font-bold border-t pt-2"><span>Total</span><span className="tabnum">{inr(viewSale.total)}</span></div>
              <div className="flex justify-between text-emerald-600"><span>Paid</span><span className="tabnum">{inr(viewSale.paidAmount)}</span></div>
              <div className="flex justify-between text-red-600 font-bold"><span>Balance Due</span><span className="tabnum">{inr(viewSale.total - viewSale.paidAmount)}</span></div>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <StatusChip status={viewSale.status} />
              <button onClick={() => toast('Print — Demo only', 'info')}
                className="flex items-center gap-2 text-sm text-[var(--color-muted)] hover:text-gray-700">
                <Printer size={15} /> Print
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}


