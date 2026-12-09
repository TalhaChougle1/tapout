import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useAppStore, useFilteredData } from '@/store/appStore'
import { useToast } from '@/components/Toast'
import DataTable from '@/components/Table'
import Modal from '@/components/Modal'
import { inr } from '@/utils/format'
import type { LedgerAccount } from '@/types'
import { BUSINESSES } from '@/config/businesses'

const TYPES = ['Asset', 'Liability', 'Income', 'Expense', 'Equity'] as const

export default function LedgerTab() {
  const { ledgerAccounts } = useFilteredData()
  const { addLedgerAccount, updateLedgerAccount, deleteLedgerAccount, selectedBusinessId, selectedBranchId } = useAppStore()
  const { toast } = useToast()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<LedgerAccount | null>(null)
  const [form, setForm] = useState({ name: '', type: 'Asset', balance: '', description: '' })

  const openAdd = () => {
    setEditing(null)
    setForm({ name: '', type: 'Asset', balance: '', description: '' })
    setModalOpen(true)
  }

  const openEdit = (la: LedgerAccount) => {
    setEditing(la)
    setForm({ name: la.name, type: la.type, balance: String(la.balance), description: la.description ?? '' })
    setModalOpen(true)
  }

  const handleSave = () => {
    if (!form.name) { toast('Name is required', 'error'); return }
    const bizId = selectedBusinessId === 'all' ? 'tapout' : selectedBusinessId
    const branchId = selectedBranchId === 'all'
      ? (BUSINESSES.find(b => b.id === bizId)?.branches[0].id ?? 'tapout-andheri')
      : selectedBranchId
    if (editing) {
      updateLedgerAccount({ ...editing, name: form.name, type: form.type as LedgerAccount['type'], balance: Number(form.balance), description: form.description })
      toast('Ledger account updated')
    } else {
      addLedgerAccount({
        id: 'la-' + Date.now(),
        businessId: bizId as 'tapout' | 'urbanthread' | 'fuelnutrition',
        branchId,
        name: form.name,
        type: form.type as LedgerAccount['type'],
        balance: Number(form.balance),
        description: form.description,
      })
      toast('Ledger account added')
    }
    setModalOpen(false)
  }

  const handleDelete = (la: LedgerAccount) => {
    deleteLedgerAccount(la.id)
    toast('Deleted', 'info')
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)] transition-colors">
          <Plus size={16} /> Add Account
        </button>
      </div>
      <DataTable
        data={ledgerAccounts as unknown[]}
        csvFilename="ledger-accounts.csv"
        columns={[
          { key: 'name', header: 'Name' },
          { key: 'type', header: 'Type' },
          { key: 'balance', header: 'Balance', render: (r) => <span className="tabnum">{inr((r as LedgerAccount).balance)}</span> },
          { key: 'description', header: 'Description', render: (r) => <span className="text-gray-400">{(r as LedgerAccount).description || '—'}</span> },
          {
            key: '_actions', header: '', sortable: false, render: (r) => (
              <div className="flex gap-2">
                <button onClick={() => openEdit(r as LedgerAccount)} className="p-1.5 text-[var(--color-muted)] hover:text-blue-600 rounded"><Pencil size={14} /></button>
                <button onClick={() => handleDelete(r as LedgerAccount)} className="p-1.5 text-[var(--color-muted)] hover:text-red-500 rounded"><Trash2 size={14} /></button>
              </div>
            )
          },
        ]}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Ledger Account' : 'Add Ledger Account'}>
        <div className="space-y-4">
          <div>
            <label className="text-sm font-medium text-[var(--color-text)] block mb-1">Account Name</label>
            <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
              className="w-full border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30" />
          </div>
          <div>
            <label className="text-sm font-medium text-[var(--color-text)] block mb-1">Type</label>
            <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
              className="w-full border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30">
              {TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-[var(--color-text)] block mb-1">Balance (₹)</label>
            <input type="number" value={form.balance} onChange={e => setForm(f => ({ ...f, balance: e.target.value }))}
              className="w-full border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30" />
          </div>
          <div>
            <label className="text-sm font-medium text-[var(--color-text)] block mb-1">Description</label>
            <input value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="w-full border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30" />
          </div>
          <div className="flex justify-end gap-3">
            <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-[var(--color-text-2)] border border-[var(--color-border)] rounded-xl hover:bg-gray-50">Cancel</button>
            <button onClick={handleSave} className="px-4 py-2 text-sm font-semibold bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)]">Save</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}



