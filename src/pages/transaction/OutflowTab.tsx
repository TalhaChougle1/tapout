import { inrFormatter, kFormatter } from '@/utils/chartHelpers'
import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useAppStore, useFilteredData } from '@/store/appStore'
import { useToast } from '@/components/Toast'
import DataTable from '@/components/Table'
import Modal from '@/components/Modal'
import { inr, fmtDate } from '@/utils/format'
import { inRange } from '@/utils/dateRange'
import type { Outflow } from '@/types'
import { BUSINESSES, getConfig } from '@/config/businesses'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { format, addMonths } from 'date-fns'

export default function OutflowTab() {
  const { outflows, activeDateRange } = useFilteredData()
  const { addOutflow, updateOutflow, deleteOutflow, selectedBusinessId, selectedBranchId, bankAccounts, vendors } = useAppStore()
  const { toast } = useToast()
  const bizId = selectedBusinessId === 'all' ? 'tapout' : selectedBusinessId
  const config = getConfig(bizId)
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<Outflow | null>(null)
  const emptyForm = () => ({ description: '', amount: '', category: config.expenseCategories[0], mode: 'Bank', reference: '', vendorId: '', bankAccountId: '' })
  const [form, setForm] = useState(emptyForm())
  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(p => ({ ...p, [k]: e.target.value }))

  const filtered = outflows.filter(x => inRange(x.date, activeDateRange))
  const total = filtered.reduce((s, x) => s + x.amount, 0)
  const monthlyData = (() => {
    const months: string[] = []
    for (let i = 5; i >= 0; i--) months.push(format(addMonths(new Date('2026-12-01'), -i), 'yyyy-MM'))
    return months.map(m => ({ month: m.slice(5) + '/' + m.slice(2, 4), amount: outflows.filter(x => x.date.startsWith(m)).reduce((s, x) => s + x.amount, 0) }))
  })()

  const bizBanks = bankAccounts.filter(b => b.businessId === bizId)
  const bizVendors = vendors.filter(v => v.businessId === bizId)

  const handleSave = () => {
    if (!form.description || !form.amount) { toast('Fill required fields', 'error'); return }
    const branchId = selectedBranchId === 'all' ? (BUSINESSES.find(b => b.id === bizId)?.branches[0].id ?? '') : selectedBranchId
    const vendor = bizVendors.find(v => v.id === form.vendorId)
    if (editing) {
      updateOutflow({ ...editing, ...form, amount: Number(form.amount), vendorName: vendor?.name, mode: form.mode as 'Cash'|'UPI'|'Bank'|'Cheque' })
      toast('Outflow updated')
    } else {
      addOutflow({ id: 'of-' + Date.now(), businessId: bizId as 'tapout'|'urbanthread'|'fuelnutrition', branchId, date: new Date().toISOString().slice(0, 10), ...form, amount: Number(form.amount), vendorName: vendor?.name, mode: form.mode as 'Cash'|'UPI'|'Bank'|'Cheque' })
      toast('Outflow added')
    }
    setOpen(false)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="text-2xl font-bold tabnum text-red-600" style={{ fontFamily: 'var(--font-heading)' }}>{inr(total)} total outflow</div>
        <button onClick={() => { setEditing(null); setForm(emptyForm()); setOpen(true) }} className="flex items-center gap-2 px-4 py-2 bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)]">
          <Plus size={16} /> Add Outflow
        </button>
      </div>

      <div className="card p-5  mb-5">
        <h3 className="text-sm font-bold text-[var(--color-text)] mb-3" style={{ fontFamily: 'var(--font-heading)' }}>Monthly Outflow</h3>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F0F4FF" />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
            <Tooltip formatter={inrFormatter} />
            <Bar dataKey="amount" fill="#EF4444" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <DataTable
        data={filtered as unknown[]}
        csvFilename="outflows.csv"
        columns={[
          { key: 'date', header: 'Date', render: r => fmtDate((r as Outflow).date) },
          { key: 'description', header: 'Description' },
          { key: 'category', header: 'Category' },
          { key: 'vendorName', header: 'Vendor', render: r => (r as Outflow).vendorName ?? '—' },
          { key: 'mode', header: 'Mode' },
          { key: 'amount', header: 'Amount', render: r => <span className="tabnum font-semibold text-red-600">{inr((r as Outflow).amount)}</span> },
          { key: '_actions', header: '', sortable: false, render: r => (
            <div className="flex gap-1">
              <button onClick={() => { setEditing(r as Outflow); setForm({ description: (r as Outflow).description, amount: String((r as Outflow).amount), category: (r as Outflow).category, mode: (r as Outflow).mode, reference: (r as Outflow).reference ?? '', vendorId: (r as Outflow).vendorId ?? '', bankAccountId: (r as Outflow).bankAccountId ?? '' }); setOpen(true) }} className="p-1.5 text-[var(--color-muted)] hover:text-blue-600 rounded"><Pencil size={14} /></button>
              <button onClick={() => { deleteOutflow((r as Outflow).id); toast('Deleted', 'info') }} className="p-1.5 text-[var(--color-muted)] hover:text-red-500 rounded"><Trash2 size={14} /></button>
            </div>
          )},
        ]}
      />

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Outflow' : 'Add Outflow'}>
        <div className="space-y-3">
          <div><label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Description</label><input value={form.description} onChange={f('description')} className="w-full border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30" /></div>
          <div><label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Amount (₹)</label><input type="number" value={form.amount} onChange={f('amount')} className="w-full border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm tabnum focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30" /></div>
          <div><label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Category</label><select value={form.category} onChange={f('category')} className="w-full border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm">{config.expenseCategories.map(c => <option key={c}>{c}</option>)}</select></div>
          <div><label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Vendor (optional)</label><select value={form.vendorId} onChange={f('vendorId')} className="w-full border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm"><option value="">—</option>{bizVendors.map(v => <option key={v.id} value={v.id}>{v.name}</option>)}</select></div>
          <div><label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Mode</label><select value={form.mode} onChange={f('mode')} className="w-full border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm">{['Cash','UPI','Bank','Cheque'].map(m => <option key={m}>{m}</option>)}</select></div>
          <div><label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Reference</label><input value={form.reference} onChange={f('reference')} className="w-full border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30" /></div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-[var(--color-text-2)] border border-[var(--color-border)] rounded-xl hover:bg-gray-50">Cancel</button>
            <button onClick={handleSave} className="px-4 py-2 text-sm font-semibold bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)]">Save</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}




