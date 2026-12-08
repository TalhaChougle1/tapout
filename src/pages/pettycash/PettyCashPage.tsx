import { inrFormatter, kFormatter } from '@/utils/chartHelpers'
import { useState, useMemo } from 'react'
import { Plus, Pencil, Trash2, AlertTriangle } from 'lucide-react'
import { useAppStore, useFilteredData } from '@/store/appStore'
import { useToast } from '@/components/Toast'
import DataTable from '@/components/Table'
import Modal from '@/components/Modal'
import PageHeader from '@/components/PageHeader'
import StatusChip from '@/components/StatusChip'
import KpiCard from '@/components/KpiCard'
import { inr, fmtDate } from '@/utils/format'
import type { PettyCashEntry } from '@/types'
import { BUSINESSES, getConfig } from '@/config/businesses'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Wallet } from 'lucide-react'

function uid() { return Math.random().toString(36).slice(2, 8) }

function getBalance(entries: PettyCashEntry[]) {
  return entries.reduce((s, e) => e.type === 'TopUp' ? s + e.amount : s - e.amount, 0)
}

export default function PettyCashPage() {
  const { pettyCash } = useFilteredData()
  const { addPettyCash, updatePettyCash, deletePettyCash, selectedBusinessId, selectedBranchId } = useAppStore()
  const { toast } = useToast()
  const bizId = selectedBusinessId === 'all' ? 'tapout' : selectedBusinessId
  const config = getConfig(bizId)

  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState<PettyCashEntry | null>(null)
  const emptyForm = () => ({ description: '', amount: '', type: 'Expense', category: config.pettyCashCategories[0], approvalStatus: 'Pending' })
  const [form, setForm] = useState(emptyForm())
  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(p => ({ ...p, [k]: e.target.value }))

  const balance = getBalance(pettyCash)
  const totalTopUps = pettyCash.filter(e => e.type === 'TopUp').reduce((s, e) => s + e.amount, 0)
  const totalExpenses = pettyCash.filter(e => e.type === 'Expense').reduce((s, e) => s + e.amount, 0)
  const lowBalance = balance < 5000

  // Per-outlet data
  const allStore = useAppStore.getState()
  const bizBranches = BUSINESSES.find(b => b.id === bizId)?.branches ?? []
  const outletData = useMemo(() => bizBranches.map(br => {
    const entries = allStore.pettyCash.filter(e => e.businessId === bizId && e.branchId === br.id)
    const bal = getBalance(entries)
    return { branch: br.name, balance: bal, low: bal < 5000 }
  }), [bizId, allStore.pettyCash])

  // Category breakdown
  const catData = useMemo(() => {
    const map: Record<string, number> = {}
    pettyCash.filter(e => e.type === 'Expense').forEach(e => { map[e.category] = (map[e.category] ?? 0) + e.amount })
    return Object.entries(map).map(([name, amount]) => ({ name, amount }))
  }, [pettyCash])

  const handleSave = () => {
    if (!form.description || !form.amount) { toast('Fill required fields', 'error'); return }
    const branchId = selectedBranchId === 'all' ? (BUSINESSES.find(b => b.id === bizId)?.branches[0].id ?? '') : selectedBranchId
    if (editing) {
      updatePettyCash({ ...editing, ...form, amount: Number(form.amount), type: form.type as PettyCashEntry['type'], approvalStatus: form.approvalStatus as PettyCashEntry['approvalStatus'] })
      toast('Entry updated')
    } else {
      addPettyCash({ id: 'pc-' + uid(), businessId: bizId as 'tapout'|'urbanthread'|'fuelnutrition', branchId, date: new Date().toISOString().slice(0, 10), ...form, amount: Number(form.amount), type: form.type as PettyCashEntry['type'], approvalStatus: form.approvalStatus as PettyCashEntry['approvalStatus'] })
      toast(form.type === 'TopUp' ? 'Top-up added' : 'Expense recorded')
    }
    setOpen(false)
  }

  return (
    <div>
      <PageHeader title="Outlet Petty Cash"
        action={
          <button onClick={() => { setEditing(null); setForm(emptyForm()); setOpen(true) }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700">
            <Plus size={16} /> Add Entry
          </button>
        }
      />

      {/* Low balance alert */}
      {lowBalance && (
        <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-700 flex items-center gap-2">
          <AlertTriangle size={16} /> Petty cash balance is below ₹5,000. Please top up.
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <KpiCard label="Current Balance" value={inr(balance)} icon={<Wallet size={16} className="text-teal-500" />} color={lowBalance ? '#EF4444' : '#0D9488'} />
        <KpiCard label="Total Top-Ups" value={inr(totalTopUps)} color="#10B981" />
        <KpiCard label="Total Expenses" value={inr(totalExpenses)} color="#EF4444" />
        <KpiCard label="Entries" value={String(pettyCash.length)} color="#6366F1" />
      </div>

      {/* Outlet summary cards */}
      {bizBranches.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          {outletData.map(o => (
            <div key={o.branch} className={`bg-white rounded-xl p-4 card-shadow ${o.low ? 'border border-red-200' : ''}`}>
              <div className="flex items-center justify-between">
                <div className="text-xs font-medium text-gray-600">{o.branch}</div>
                {o.low && <AlertTriangle size={14} className="text-amber-500" />}
              </div>
              <div className={`text-lg font-bold tabnum mt-1 ${o.low ? 'text-red-600' : 'text-gray-800'}`}>{inr(o.balance)}</div>
            </div>
          ))}
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-5 card-shadow">
          <h3 className="text-sm font-bold text-gray-700 mb-3" style={{ fontFamily: 'var(--font-heading)' }}>Outlet Comparison</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={outletData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F4FF" />
              <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <YAxis dataKey="branch" type="category" tick={{ fontSize: 11 }} width={80} />
              <Tooltip formatter={inrFormatter} />
              <Bar dataKey="balance" fill="#0D9488" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-white rounded-2xl p-5 card-shadow">
          <h3 className="text-sm font-bold text-gray-700 mb-3" style={{ fontFamily: 'var(--font-heading)' }}>Expense by Category</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={catData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F4FF" />
              <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(1)}k`} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 10 }} width={90} />
              <Tooltip formatter={inrFormatter} />
              <Bar dataKey="amount" fill="#6366F1" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Petty Cash Book */}
      <DataTable
        data={pettyCash as unknown[]}
        csvFilename="petty-cash.csv"
        columns={[
          { key: 'date', header: 'Date', render: r => fmtDate((r as PettyCashEntry).date) },
          { key: 'description', header: 'Description' },
          { key: 'type', header: 'Type', render: r => <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${(r as PettyCashEntry).type === 'TopUp' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>{(r as PettyCashEntry).type}</span> },
          { key: 'category', header: 'Category' },
          { key: 'amount', header: 'Amount', render: r => <span className={`tabnum font-semibold ${(r as PettyCashEntry).type === 'TopUp' ? 'text-emerald-600' : 'text-red-600'}`}>{(r as PettyCashEntry).type === 'TopUp' ? '+' : '-'}{inr((r as PettyCashEntry).amount)}</span> },
          { key: 'approvalStatus', header: 'Approval', render: r => <StatusChip status={(r as PettyCashEntry).approvalStatus} /> },
          { key: '_actions', header: '', sortable: false, render: r => (
            <div className="flex gap-1">
              <button onClick={() => { setEditing(r as PettyCashEntry); setForm({ description: (r as PettyCashEntry).description, amount: String((r as PettyCashEntry).amount), type: (r as PettyCashEntry).type, category: (r as PettyCashEntry).category, approvalStatus: (r as PettyCashEntry).approvalStatus }); setOpen(true) }} className="p-1.5 text-gray-400 hover:text-blue-600 rounded"><Pencil size={14} /></button>
              <button onClick={() => { deletePettyCash((r as PettyCashEntry).id); toast('Deleted', 'info') }} className="p-1.5 text-gray-400 hover:text-red-500 rounded"><Trash2 size={14} /></button>
            </div>
          )},
        ]}
      />

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Entry' : 'Add Petty Cash Entry'}>
        <div className="space-y-3">
          <div><label className="text-xs font-medium text-gray-600 block mb-1">Description</label><input value={form.description} onChange={f('description')} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" /></div>
          <div><label className="text-xs font-medium text-gray-600 block mb-1">Amount (₹)</label><input type="number" value={form.amount} onChange={f('amount')} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm tabnum focus:outline-none focus:ring-2 focus:ring-blue-200" /></div>
          <div><label className="text-xs font-medium text-gray-600 block mb-1">Type</label><select value={form.type} onChange={f('type')} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"><option value="Expense">Expense</option><option value="TopUp">Top-Up</option></select></div>
          <div><label className="text-xs font-medium text-gray-600 block mb-1">Category</label><select value={form.category} onChange={f('category')} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">{config.pettyCashCategories.map(c => <option key={c}>{c}</option>)}</select></div>
          <div><label className="text-xs font-medium text-gray-600 block mb-1">Approval Status</label><select value={form.approvalStatus} onChange={f('approvalStatus')} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm"><option>Pending</option><option>Approved</option><option>Rejected</option></select></div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setOpen(false)} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
            <button onClick={handleSave} className="px-4 py-2 text-sm font-semibold bg-blue-600 text-white rounded-xl hover:bg-blue-700">Save</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}


