import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useAppStore, useFilteredData } from '@/store/appStore'
import { useToast } from '@/components/Toast'
import DataTable from '@/components/Table'
import Modal from '@/components/Modal'
import StatusChip from '@/components/StatusChip'
import { inr, fmtDate } from '@/utils/format'
import type { Customer } from '@/types'
import { BUSINESSES, getConfig } from '@/config/businesses'

export default function CustomersTab() {
  const { customers } = useFilteredData()
  const { addCustomer, updateCustomer, deleteCustomer, selectedBusinessId, selectedBranchId } = useAppStore()
  const { toast } = useToast()
  const bizId = selectedBusinessId === 'all' ? 'tapout' : selectedBusinessId
  const config = getConfig(bizId)

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Customer | null>(null)
  const emptyForm = () => ({ name: '', contact: '', email: '', address: '', membershipType: '', status: 'Active', outstandingBalance: '0', joiningDate: new Date().toISOString().slice(0, 10) })
  const [form, setForm] = useState(emptyForm())

  const openAdd = () => { setEditing(null); setForm(emptyForm()); setModalOpen(true) }
  const openEdit = (c: Customer) => {
    setEditing(c)
    setForm({ name: c.name, contact: c.contact, email: c.email, address: c.address, membershipType: c.membershipType ?? '', status: c.status, outstandingBalance: String(c.outstandingBalance), joiningDate: c.joiningDate })
    setModalOpen(true)
  }

  const handleSave = () => {
    if (!form.name) { toast('Name is required', 'error'); return }
    const branchId = selectedBranchId === 'all' ? (BUSINESSES.find(b => b.id === bizId)?.branches[0].id ?? '') : selectedBranchId
    if (editing) {
      updateCustomer({ ...editing, ...form, outstandingBalance: Number(form.outstandingBalance), status: form.status as Customer['status'] })
      toast(`${config.customerLabel} updated`)
    } else {
      addCustomer({ id: 'c-' + Date.now(), businessId: bizId as 'tapout' | 'urbanthread' | 'fuelnutrition', branchId, ...form, outstandingBalance: Number(form.outstandingBalance), status: form.status as Customer['status'] })
      toast(`${config.customerLabel} added`)
    }
    setModalOpen(false)
  }

  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)] transition-colors">
          <Plus size={16} /> Add {config.customerLabel}
        </button>
      </div>
      <DataTable
        data={customers as unknown[]}
        csvFilename="customers.csv"
        columns={[
          { key: 'name', header: config.customerLabel },
          { key: 'contact', header: 'Contact' },
          { key: 'email', header: 'Email' },
          { key: 'joiningDate', header: 'Joined', render: r => fmtDate((r as Customer).joiningDate) },
          { key: 'membershipType', header: 'Type', render: r => (r as Customer).membershipType ?? '—' },
          { key: 'status', header: 'Status', render: r => <StatusChip status={(r as Customer).status} /> },
          { key: 'outstandingBalance', header: 'Outstanding', render: r => <span className={`tabnum font-semibold ${(r as Customer).outstandingBalance > 0 ? 'text-red-600' : 'text-[var(--color-muted)]'}`}>{inr((r as Customer).outstandingBalance)}</span> },
          {
            key: '_actions', header: '', sortable: false, render: r => (
              <div className="flex gap-1">
                <button onClick={() => openEdit(r as Customer)} className="p-1.5 text-[var(--color-muted)] hover:text-blue-600 rounded"><Pencil size={14} /></button>
                <button onClick={() => { deleteCustomer((r as Customer).id); toast('Deleted', 'info') }} className="p-1.5 text-[var(--color-muted)] hover:text-red-500 rounded"><Trash2 size={14} /></button>
              </div>
            )
          },
        ]}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? `Edit ${config.customerLabel}` : `Add ${config.customerLabel}`}>
        <div className="space-y-3">
          {[
            { label: 'Name', k: 'name' }, { label: 'Contact', k: 'contact' }, { label: 'Email', k: 'email' },
            { label: 'Address', k: 'address' }, { label: 'Membership Type', k: 'membershipType' },
            { label: 'Outstanding Balance (₹)', k: 'outstandingBalance' },
          ].map(({ label, k }) => (
            <div key={k}>
              <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">{label}</label>
              <input value={(form as Record<string, string>)[k]} onChange={f(k)}
                className="w-full border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30" />
            </div>
          ))}
          <div>
            <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Status</label>
            <select value={form.status} onChange={f('status')} className="w-full border border-[var(--color-border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30">
              {['Active', 'Inactive', 'Overdue'].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-[var(--color-text-2)] border border-[var(--color-border)] rounded-xl hover:bg-gray-50">Cancel</button>
            <button onClick={handleSave} className="px-4 py-2 text-sm font-semibold bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)]">Save</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}



