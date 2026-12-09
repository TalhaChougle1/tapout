import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useAppStore, useFilteredData } from '@/store/appStore'
import { useToast } from '@/components/Toast'
import DataTable from '@/components/Table'
import Modal from '@/components/Modal'
import { inr, fmtDate } from '@/utils/format'
import { inrFormatter } from '@/utils/chartHelpers'
import { inRange } from '@/utils/dateRange'
import type { Inflow } from '@/types'
import { BUSINESSES, getConfig } from '@/config/businesses'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { format, addMonths } from 'date-fns'

export default function InflowTab() {
  const { inflows, activeDateRange } = useFilteredData()
  const { addInflow, updateInflow, deleteInflow, selectedBusinessId, selectedBranchId, bankAccounts } = useAppStore()
  const { toast } = useToast()
  const bizId = selectedBusinessId === 'all' ? 'tapout' : selectedBusinessId
  const config = getConfig(bizId)

  const [open,    setOpen]    = useState(false)
  const [editing, setEditing] = useState<Inflow | null>(null)
  const emptyForm = () => ({ description: '', amount: '', category: config.incomeCategories[0], mode: 'Bank', reference: '', bankAccountId: '' })
  const [form, setForm] = useState(emptyForm())
  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(p => ({ ...p, [k]: e.target.value }))

  const filtered = inflows.filter(x => inRange(x.date, activeDateRange))
  const total    = filtered.reduce((s, x) => s + x.amount, 0)
  const bizBanks = bankAccounts.filter(b => b.businessId === bizId)

  const monthlyData = (() => {
    const months: string[] = []
    for (let i = 5; i >= 0; i--) months.push(format(addMonths(new Date('2026-12-01'), -i), 'yyyy-MM'))
    return months.map(m => ({
      month: m.slice(5) + '/' + m.slice(2, 4),
      amount: inflows.filter(x => x.date.startsWith(m)).reduce((s, x) => s + x.amount, 0),
    }))
  })()

  const openAdd = () => { setEditing(null); setForm(emptyForm()); setOpen(true) }
  const openEdit = (i: Inflow) => {
    setEditing(i)
    setForm({ description: i.description, amount: String(i.amount), category: i.category, mode: i.mode, reference: i.reference ?? '', bankAccountId: i.bankAccountId ?? '' })
    setOpen(true)
  }

  const handleSave = () => {
    if (!form.description || !form.amount) { toast('Fill required fields', 'error'); return }
    const branchId = selectedBranchId === 'all' ? (BUSINESSES.find(b => b.id === bizId)?.branches[0].id ?? '') : selectedBranchId
    if (editing) {
      updateInflow({ ...editing, ...form, amount: Number(form.amount), mode: form.mode as Inflow['mode'] })
      toast('Inflow updated')
    } else {
      addInflow({ id: 'if-' + Date.now(), businessId: bizId as 'tapout' | 'urbanthread' | 'fuelnutrition', branchId, date: new Date().toISOString().slice(0, 10), ...form, amount: Number(form.amount), mode: form.mode as Inflow['mode'] })
      toast('Inflow added')
    }
    setOpen(false)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
        <div className="text-xl font-bold tabnum text-emerald-600" style={{ fontFamily: 'var(--font-heading)' }}>
          {inr(total)} total inflow
        </div>
        <button onClick={openAdd}
          className="flex items-center gap-2 px-4 py-2.5 bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)] active:scale-95 transition-all">
          <Plus size={16} /> Add Inflow
        </button>
      </div>

      <div className="card p-4  mb-5">
        <h3 className="text-sm font-bold text-[var(--color-text)] mb-3" style={{ fontFamily: 'var(--font-heading)' }}>Monthly Inflow</h3>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F0F4FF" />
            <XAxis dataKey="month" tick={{ fontSize: 10 }} />
            <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} width={44} />
            <Tooltip formatter={inrFormatter} />
            <Bar dataKey="amount" fill="#10B981" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <DataTable
        data={filtered as unknown[]}
        csvFilename="inflows.csv"
        columns={[
          { key: 'description', header: 'Description', primary: true },
          { key: 'date',        header: 'Date',        render: r => fmtDate((r as Inflow).date) },
          { key: 'category',    header: 'Category' },
          { key: 'mode',        header: 'Mode' },
          { key: 'amount',      header: 'Amount',      render: r => <span className="tabnum font-semibold text-emerald-600">{inr((r as Inflow).amount)}</span> },
          {
            key: '_actions', header: '', sortable: false,
            render: r => (
              <div className="flex gap-1">
                <button onClick={() => openEdit(r as Inflow)}  className="p-1.5 text-[var(--color-muted)] hover:text-blue-600 rounded-lg"><Pencil size={14} /></button>
                <button onClick={() => { deleteInflow((r as Inflow).id); toast('Deleted', 'info') }} className="p-1.5 text-[var(--color-muted)] hover:text-red-500 rounded-lg"><Trash2 size={14} /></button>
              </div>
            ),
          },
        ]}
      />

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Inflow' : 'Add Inflow'}>
        <div className="space-y-3">
          <div><label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Description</label><input value={form.description} onChange={f('description')} className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30" /></div>
          <div><label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Amount (₹)</label><input type="number" value={form.amount} onChange={f('amount')} className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm tabnum focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30" /></div>
          <div>
            <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Category</label>
            <select value={form.category} onChange={f('category')} className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm">
              {config.incomeCategories.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Mode</label>
            <select value={form.mode} onChange={f('mode')} className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm">
              {['Cash', 'UPI', 'Bank', 'Cheque'].map(m => <option key={m}>{m}</option>)}
            </select>
          </div>
          <div><label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Reference</label><input value={form.reference} onChange={f('reference')} className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30" /></div>
          <div>
            <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Bank Account</label>
            <select value={form.bankAccountId} onChange={f('bankAccountId')} className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm">
              <option value="">—</option>
              {bizBanks.map(b => <option key={b.id} value={b.id}>{b.bankName} •••{b.accountNo.slice(-4)}</option>)}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setOpen(false)} className="flex-1 py-2.5 text-sm text-[var(--color-text-2)] border border-[var(--color-border)] rounded-xl hover:bg-gray-50">Cancel</button>
            <button onClick={handleSave} className="flex-1 py-2.5 text-sm font-semibold bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)]">
              {editing ? 'Save Changes' : 'Add'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}


