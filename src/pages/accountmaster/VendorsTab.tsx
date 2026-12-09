import { useState } from 'react'
import { Plus, Pencil, Trash2, ExternalLink } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAppStore, useFilteredData } from '@/store/appStore'
import { useToast } from '@/components/Toast'
import DataTable from '@/components/Table'
import Modal from '@/components/Modal'
import { inr } from '@/utils/format'
import StatusChip from '@/components/StatusChip'
import type { Vendor } from '@/types'
import { BUSINESSES, getConfig } from '@/config/businesses'

export default function VendorsTab() {
  const { vendors } = useFilteredData()
  const { addVendor, updateVendor, deleteVendor, selectedBusinessId, selectedBranchId } = useAppStore()
  const { toast } = useToast()
  const navigate = useNavigate()
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Vendor | null>(null)
  const bizId = selectedBusinessId === 'all' ? 'tapout' : selectedBusinessId
  const config = getConfig(bizId)

  const emptyForm = () => ({ name: '', gstin: '', pan: '', contact: '', email: '', address: '', paymentTerms: '30', bankName: '', accountNo: '', ifsc: '', outstandingBalance: '0', category: config.vendorCategories[0] })
  const [form, setForm] = useState(emptyForm())

  const openAdd = () => { setEditing(null); setForm(emptyForm()); setModalOpen(true) }
  const openEdit = (v: Vendor) => {
    setEditing(v)
    setForm({ name: v.name, gstin: v.gstin, pan: v.pan, contact: v.contact, email: v.email, address: v.address, paymentTerms: String(v.paymentTerms), bankName: v.bankName, accountNo: v.accountNo, ifsc: v.ifsc, outstandingBalance: String(v.outstandingBalance), category: v.category })
    setModalOpen(true)
  }

  const handleSave = () => {
    if (!form.name) { toast('Name is required', 'error'); return }
    const branchId = selectedBranchId === 'all' ? (BUSINESSES.find(b => b.id === bizId)?.branches[0].id ?? '') : selectedBranchId
    if (editing) {
      updateVendor({ ...editing, ...form, paymentTerms: Number(form.paymentTerms), outstandingBalance: Number(form.outstandingBalance) })
      toast('Vendor updated')
    } else {
      addVendor({ id: 'v-' + Date.now(), businessId: bizId as 'tapout' | 'urbanthread' | 'fuelnutrition', branchId, ...form, paymentTerms: Number(form.paymentTerms), outstandingBalance: Number(form.outstandingBalance) })
      toast('Vendor added')
    }
    setModalOpen(false)
  }

  const f = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(p => ({ ...p, [k]: e.target.value }))

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={openAdd} className="flex items-center gap-2 px-4 py-2 bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)] transition-colors">
          <Plus size={16} /> Add Vendor
        </button>
      </div>
      <DataTable
        data={vendors as unknown[]}
        csvFilename="vendors.csv"
        columns={[
          { key: 'name',                header: 'Vendor Name', primary: true },
          { key: 'category',            header: 'Category' },
          { key: 'gstin',               header: 'GSTIN', hideOnMobile: true },
          { key: 'contact',             header: 'Contact' },
          { key: 'paymentTerms',        header: 'Terms', render: r => <span>{(r as Vendor).paymentTerms} days</span> },
          { key: 'outstandingBalance',  header: 'Outstanding', render: r => <span className={`tabnum font-semibold ${(r as Vendor).outstandingBalance > 0 ? 'text-red-600' : 'text-[var(--color-muted)]'}`}>{inr((r as Vendor).outstandingBalance)}</span> },
          {
            key: '_actions', header: '', sortable: false, render: r => (
              <div className="flex gap-1">
                <button onClick={() => navigate(`/account-master/vendors/${(r as Vendor).id}`)} className="p-1.5 text-[var(--color-muted)] hover:text-blue-600 rounded-lg" title="Detail"><ExternalLink size={14} /></button>
                <button onClick={() => openEdit(r as Vendor)} className="p-1.5 text-[var(--color-muted)] hover:text-blue-600 rounded-lg" title="Edit"><Pencil size={14} /></button>
                <button onClick={() => { deleteVendor((r as Vendor).id); toast('Deleted', 'info') }} className="p-1.5 text-[var(--color-muted)] hover:text-red-500 rounded-lg" title="Delete"><Trash2 size={14} /></button>
              </div>
            )
          },
        ]}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Vendor' : 'Add Vendor'} size="lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { label: 'Vendor Name', k: 'name' as const },
            { label: 'GSTIN', k: 'gstin' as const },
            { label: 'PAN', k: 'pan' as const },
            { label: 'Contact', k: 'contact' as const },
            { label: 'Email', k: 'email' as const },
            { label: 'Payment Terms (days)', k: 'paymentTerms' as const },
            { label: 'Bank Name', k: 'bankName' as const },
            { label: 'Account No.', k: 'accountNo' as const },
            { label: 'IFSC', k: 'ifsc' as const },
            { label: 'Outstanding Balance (₹)', k: 'outstandingBalance' as const },
          ].map(({ label, k }) => (
            <div key={k}>
              <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">{label}</label>
              <input value={form[k]} onChange={f(k)} className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30" />
            </div>
          ))}
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Address</label>
            <input value={form.address} onChange={f('address')} className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30" />
          </div>
          <div>
            <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Category</label>
            <select value={form.category} onChange={f('category')} className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm focus:outline-none">
              {config.vendorCategories.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={() => setModalOpen(false)} className="flex-1 py-2.5 text-sm text-[var(--color-text-2)] border border-[var(--color-border)] rounded-xl hover:bg-gray-50">Cancel</button>
          <button onClick={handleSave} className="flex-1 py-2.5 text-sm font-semibold bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)]">Save</button>
        </div>
      </Modal>
    </div>
  )
}



