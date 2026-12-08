import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import { useAppStore, useFilteredData } from '@/store/appStore'
import { useToast } from '@/components/Toast'
import DataTable from '@/components/Table'
import Modal from '@/components/Modal'
import { inr } from '@/utils/format'
import type { BankAccount } from '@/types'
import { BUSINESSES } from '@/config/businesses'

export default function BankAccountsTab() {
  const { bankAccounts } = useFilteredData()
  const { addBankAccount, updateBankAccount, deleteBankAccount, selectedBusinessId, selectedBranchId } = useAppStore()
  const { toast } = useToast()
  const bizId = selectedBusinessId === 'all' ? 'tapout' : selectedBusinessId
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<BankAccount | null>(null)
  const emptyForm = () => ({ bankName: '', accountNo: '', ifsc: '', balance: '0', type: 'Current' })
  const [form, setForm] = useState(emptyForm())
  const f = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(p => ({ ...p, [k]: e.target.value }))

  const handleSave = () => {
    if (!form.bankName) { toast('Bank name is required', 'error'); return }
    const branchId = selectedBranchId === 'all' ? (BUSINESSES.find(b => b.id === bizId)?.branches[0].id ?? '') : selectedBranchId
    if (editing) {
      updateBankAccount({ ...editing, ...form, balance: Number(form.balance), type: form.type as BankAccount['type'] })
      toast('Bank account updated')
    } else {
      addBankAccount({ id: 'ba-' + Date.now(), businessId: bizId as 'tapout' | 'urbanthread' | 'fuelnutrition', branchId, ...form, balance: Number(form.balance), type: form.type as BankAccount['type'] })
      toast('Bank account added')
    }
    setModalOpen(false)
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <button onClick={() => { setEditing(null); setForm(emptyForm()); setModalOpen(true) }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700">
          <Plus size={16} /> Add Bank Account
        </button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {bankAccounts.map(ba => (
          <div key={ba.id} className="bg-white rounded-xl p-4 card-shadow">
            <div className="text-xs text-gray-400 font-medium">{ba.bankName}</div>
            <div className="text-sm font-semibold text-gray-700 mt-0.5">{ba.type} · •••{ba.accountNo.slice(-4)}</div>
            <div className="text-xl font-bold text-gray-900 tabnum mt-1">{inr(ba.balance)}</div>
          </div>
        ))}
      </div>

      <DataTable
        data={bankAccounts as unknown[]}
        csvFilename="bank-accounts.csv"
        columns={[
          { key: 'bankName', header: 'Bank' },
          { key: 'type', header: 'Type' },
          { key: 'accountNo', header: 'Account No.' },
          { key: 'ifsc', header: 'IFSC' },
          { key: 'balance', header: 'Balance', render: r => <span className="tabnum font-semibold text-gray-800">{inr((r as BankAccount).balance)}</span> },
          {
            key: '_actions', header: '', sortable: false, render: r => (
              <div className="flex gap-1">
                <button onClick={() => { setEditing(r as BankAccount); setForm({ bankName: (r as BankAccount).bankName, accountNo: (r as BankAccount).accountNo, ifsc: (r as BankAccount).ifsc, balance: String((r as BankAccount).balance), type: (r as BankAccount).type }); setModalOpen(true) }} className="p-1.5 text-gray-400 hover:text-blue-600 rounded"><Pencil size={14} /></button>
                <button onClick={() => { deleteBankAccount((r as BankAccount).id); toast('Deleted', 'info') }} className="p-1.5 text-gray-400 hover:text-red-500 rounded"><Trash2 size={14} /></button>
              </div>
            )
          },
        ]}
      />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Bank Account' : 'Add Bank Account'}>
        <div className="space-y-3">
          {[{ label: 'Bank Name', k: 'bankName' }, { label: 'Account No.', k: 'accountNo' }, { label: 'IFSC', k: 'ifsc' }, { label: 'Balance (₹)', k: 'balance' }].map(({ label, k }) => (
            <div key={k}>
              <label className="text-xs font-medium text-gray-600 block mb-1">{label}</label>
              <input value={(form as Record<string, string>)[k]} onChange={f(k)} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
            </div>
          ))}
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Type</label>
            <select value={form.type} onChange={f('type')} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm">
              <option>Current</option><option>Savings</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
            <button onClick={handleSave} className="px-4 py-2 text-sm font-semibold bg-blue-600 text-white rounded-xl hover:bg-blue-700">Save</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

