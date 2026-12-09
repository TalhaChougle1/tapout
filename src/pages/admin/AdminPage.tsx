import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import TopBar from '@/components/TopBar'
import { useAppStore, useIsAdmin } from '@/store/appStore'
import { useToast } from '@/components/Toast'
import Modal from '@/components/Modal'
import ConfirmDialog from '@/components/ConfirmDialog'
import type { AdminBusiness, AdminBranch, AppUser, WidgetConfig, BusinessConfig } from '@/types'
import { Plus, Pencil, Trash2, GripVertical, Download, Upload, RotateCcw, Eye, EyeOff } from 'lucide-react'
import { uid } from '@/store/appStore'

const DEFAULT_BIZ_CONFIG: BusinessConfig = {
  customerLabel: 'Customer', customerLabelPlural: 'Customers', saleLabel: 'Sale',
  expenseCategories: ['Rent', 'Utilities', 'Other'], incomeCategories: ['Sales'],
  vendorCategories: ['Supplier'], employeeRoles: ['Manager', 'Staff'],
  saleLineItemLabel: 'Item', pettyCashCategories: ['Supplies', 'Other'],
  gstDefault: 18, invoicePrefix: 'INV', paymentTermsDefault: 30, fyStartMonth: 4,
}

const TABS = ['Businesses','Branches','Vocabulary','Categories','Branding','Dashboard Layout','Users','Data Tools'] as const
type Tab = typeof TABS[number]

export default function AdminPage() {
  const isAdmin = useIsAdmin()
  const [activeTab, setActiveTab] = useState<Tab>('Businesses')

  if (!isAdmin) return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="text-center space-y-2">
        <div className="text-4xl">🔒</div>
        <div className="text-[var(--color-text)] font-semibold">Admin access required</div>
        <div className="text-sm text-[var(--color-muted)]">Log in as Admin to access this page.</div>
      </div>
    </div>
  )

  return (
    <div>
      <TopBar title="Admin Settings" subtitle="Manage businesses, branches, categories, and branding" />

      {/* Tabs */}
      <div className="flex gap-1 overflow-x-auto pb-1 mb-6 border-b border-[var(--color-border)]">
        {TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 transition-colors -mb-px
              ${activeTab === tab
                ? 'border-[var(--color-brand)] text-[var(--color-brand)]'
                : 'border-transparent text-[var(--color-muted)] hover:text-[var(--color-text)]'
              }`}
          >{tab}</button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={activeTab}
          initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-4}}
          transition={{duration:0.18}}>
          {activeTab === 'Businesses'       && <BusinessesTab />}
          {activeTab === 'Branches'         && <BranchesTab />}
          {activeTab === 'Vocabulary'       && <VocabularyTab />}
          {activeTab === 'Categories'       && <CategoriesTab />}
          {activeTab === 'Branding'         && <BrandingTab />}
          {activeTab === 'Dashboard Layout' && <DashboardLayoutTab />}
          {activeTab === 'Users'            && <UsersTab />}
          {activeTab === 'Data Tools'       && <DataToolsTab />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

// ── Businesses tab ─────────────────────────────────────────────────────────
function BusinessesTab() {
  const { adminBusinesses, addAdminBusiness, updateAdminBusiness, deleteAdminBusiness } = useAppStore()
  const { toast } = useToast()
  const [open, setOpen]       = useState(false)
  const [editing, setEditing] = useState<AdminBusiness | null>(null)
  const [delId, setDelId]     = useState<string | null>(null)

  const emptyForm = (): Omit<AdminBusiness,'config'> => ({ id: '', name: '', shortCode: '', accent: '#00AEEF', accentText: '#FFFFFF', industryType: 'custom', currency: 'INR', logoDataUrl: undefined })
  const [form, setForm]       = useState(emptyForm())
  const f = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(p => ({ ...p, [k]: e.target.value }))

  const handleSave = () => {
    if (!form.name) { toast('Name required', 'error'); return }
    const bizConfig: BusinessConfig = DEFAULT_BIZ_CONFIG
    if (editing) {
      updateAdminBusiness({ ...editing, ...form })
      toast('Business updated')
    } else {
      addAdminBusiness({ ...form, id: form.name.toLowerCase().replace(/\s+/g,'-'), config: bizConfig })
      toast('Business added')
    }
    setOpen(false)
  }

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex justify-end">
        <button onClick={() => { setEditing(null); setForm(emptyForm()); setOpen(true) }}
          className="flex items-center gap-2 px-4 py-2.5 bg-[var(--color-brand)] text-white text-sm font-semibold rounded-xl hover:bg-[var(--color-brand-dark)] active:scale-[0.98] transition-all">
          <Plus size={15}/> Add Business
        </button>
      </div>

      <div className="space-y-3">
        {adminBusinesses.map(biz => (
          <div key={biz.id} className="card p-4 flex items-center gap-4">
            <span className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm flex-shrink-0"
              style={{background: biz.accent, color: biz.accentText}}>{biz.shortCode}</span>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-[var(--color-text)]">{biz.name}</div>
              <div className="text-xs text-[var(--color-muted)]">{biz.industryType} · {biz.currency}</div>
            </div>
            <div className="flex gap-1">
              <button onClick={() => { setEditing(biz); setForm({ id:biz.id, name:biz.name, shortCode:biz.shortCode, accent:biz.accent, accentText:biz.accentText, industryType:biz.industryType, currency:biz.currency }); setOpen(true) }}
                className="p-2 text-[var(--color-muted)] hover:text-[var(--color-brand)] rounded-xl hover:bg-[var(--color-border)] transition-colors"><Pencil size={15}/></button>
              <button onClick={() => setDelId(biz.id)}
                className="p-2 text-[var(--color-muted)] hover:text-red-500 rounded-xl hover:bg-red-50 transition-colors"><Trash2 size={15}/></button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Business' : 'Add Business'}>
        <div className="space-y-3">
          {[{l:'Name',k:'name'},{l:'Short Code (2 chars)',k:'shortCode'},{l:'Accent Colour',k:'accent'},{l:'Text on Accent',k:'accentText'},{l:'Currency',k:'currency'}].map(({l,k}) => (
            <div key={k}>
              <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">{l}</label>
              <input value={(form as Record<string,string>)[k]} onChange={f(k as keyof typeof form)}
                type={k.includes('olor') ? 'color' : 'text'}
                className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm bg-[var(--color-surface)] text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30"/>
            </div>
          ))}
          <div>
            <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Industry Type</label>
            <select value={form.industryType} onChange={f('industryType')}
              className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm bg-[var(--color-surface)] text-[var(--color-text)] focus:outline-none">
              {['gym','clothing','supplements','custom'].map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setOpen(false)} className="flex-1 py-2.5 text-sm border border-[var(--color-border)] rounded-xl hover:bg-[var(--color-border)] text-[var(--color-text-2)] transition-colors">Cancel</button>
            <button onClick={handleSave} className="flex-1 py-2.5 text-sm font-semibold bg-[var(--color-brand)] text-white rounded-xl hover:bg-[var(--color-brand-dark)] transition-colors">Save</button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog open={!!delId} onClose={() => setDelId(null)} onConfirm={() => { deleteAdminBusiness(delId!); toast('Business deleted','info') }}
        title="Delete Business" message="This will remove the business config. Existing transaction data is not deleted. Continue?" danger confirmLabel="Delete"/>
    </div>
  )
}

// ── Branches tab ───────────────────────────────────────────────────────────
function BranchesTab() {
  const { adminBranches, adminBusinesses, addAdminBranch, updateAdminBranch, deleteAdminBranch } = useAppStore()
  const { toast } = useToast()
  const [bizFilter, setBizFilter] = useState(adminBusinesses[0]?.id ?? '')
  const [open, setOpen]           = useState(false)
  const [editing, setEditing]     = useState<AdminBranch | null>(null)
  const [delId, setDelId]         = useState<string | null>(null)
  const emptyForm = (): Omit<AdminBranch,'sortOrder'> => ({ id:'', businessId: bizFilter, name:'', city:'', manager:'', status:'Active' })
  const [form, setForm] = useState(emptyForm())
  const f = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(p => ({ ...p, [k]: e.target.value }))

  const filtered = adminBranches.filter(b => b.businessId === bizFilter)

  const handleSave = () => {
    if (!form.name) { toast('Name required','error'); return }
    if (editing) {
      updateAdminBranch({ ...editing, ...form })
      toast('Branch updated')
    } else {
      addAdminBranch({ ...form, id: uid(), sortOrder: filtered.length })
      toast('Branch added')
    }
    setOpen(false)
  }

  return (
    <div className="max-w-2xl space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <select value={bizFilter} onChange={e => setBizFilter(e.target.value)}
          className="border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm bg-[var(--color-surface)] text-[var(--color-text)] focus:outline-none flex-1 max-w-xs">
          {adminBusinesses.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
        </select>
        <button onClick={() => { setEditing(null); setForm({...emptyForm(), businessId: bizFilter}); setOpen(true) }}
          className="flex items-center gap-2 px-4 py-2.5 bg-[var(--color-brand)] text-white text-sm font-semibold rounded-xl hover:bg-[var(--color-brand-dark)] active:scale-[0.98] transition-all">
          <Plus size={15}/> Add Branch
        </button>
      </div>

      <div className="space-y-2">
        {filtered.map(br => (
          <div key={br.id} className="card p-3 flex items-center gap-3">
            <GripVertical size={15} className="text-[var(--color-muted)] flex-shrink-0 cursor-grab"/>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm text-[var(--color-text)]">{br.name}</div>
              <div className="text-xs text-[var(--color-muted)]">{br.city} {br.manager ? '· ' + br.manager : ''}</div>
            </div>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${br.status === 'Active' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-gray-100 text-gray-500 border-gray-200'}`}>{br.status}</span>
            <div className="flex gap-1">
              <button onClick={() => { setEditing(br); setForm({ id:br.id, businessId:br.businessId, name:br.name, city:br.city, manager:br.manager, status:br.status }); setOpen(true) }}
                className="p-1.5 text-[var(--color-muted)] hover:text-[var(--color-brand)] rounded-xl hover:bg-[var(--color-border)] transition-colors"><Pencil size={14}/></button>
              <button onClick={() => setDelId(br.id)}
                className="p-1.5 text-[var(--color-muted)] hover:text-red-500 rounded-xl hover:bg-red-50 transition-colors"><Trash2 size={14}/></button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && <div className="text-sm text-[var(--color-muted)] text-center py-6">No branches for this business.</div>}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit Branch' : 'Add Branch'}>
        <div className="space-y-3">
          {[{l:'Branch Name',k:'name'},{l:'City',k:'city'},{l:'Manager',k:'manager'}].map(({l,k}) => (
            <div key={k}>
              <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">{l}</label>
              <input value={(form as Record<string,string>)[k]} onChange={f(k as keyof typeof form)}
                className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm bg-[var(--color-surface)] text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30"/>
            </div>
          ))}
          <div>
            <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Status</label>
            <select value={form.status} onChange={f('status')} className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm bg-[var(--color-surface)] text-[var(--color-text)] focus:outline-none">
              <option>Active</option><option>Inactive</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setOpen(false)} className="flex-1 py-2.5 text-sm border border-[var(--color-border)] rounded-xl hover:bg-[var(--color-border)] text-[var(--color-text-2)] transition-colors">Cancel</button>
            <button onClick={handleSave} className="flex-1 py-2.5 text-sm font-semibold bg-[var(--color-brand)] text-white rounded-xl hover:bg-[var(--color-brand-dark)] transition-colors">Save</button>
          </div>
        </div>
      </Modal>
      <ConfirmDialog open={!!delId} onClose={() => setDelId(null)} onConfirm={() => { deleteAdminBranch(delId!); toast('Branch deleted','info') }}
        title="Delete Branch" message="Remove this branch?" danger confirmLabel="Delete"/>
    </div>
  )
}

// ── Vocabulary tab ─────────────────────────────────────────────────────────
function VocabularyTab() {
  const { adminBusinesses, updateAdminBusiness } = useAppStore()
  const { toast } = useToast()
  const [bizId, setBizId] = useState(adminBusinesses[0]?.id ?? '')
  const biz = adminBusinesses.find(b => b.id === bizId)
  if (!biz) return null

  const updateField = (field: string, val: string) => {
    updateAdminBusiness({ ...biz, config: { ...biz.config, [field]: val } })
    toast('Saved', 'success')
  }

  return (
    <div className="max-w-lg space-y-4">
      <select value={bizId} onChange={e => setBizId(e.target.value)}
        className="border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm bg-[var(--color-surface)] text-[var(--color-text)] focus:outline-none w-full max-w-xs">
        {adminBusinesses.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
      </select>

      <div className="card p-5 space-y-4">
        {[
          {l:'Customer Label (singular)',f:'customerLabel'},
          {l:'Customer Label (plural)',  f:'customerLabelPlural'},
          {l:'Sale Label',               f:'saleLabel'},
          {l:'Line Item Label',          f:'saleLineItemLabel'},
          {l:'Invoice Prefix',           f:'invoicePrefix'},
          {l:'Default Payment Terms (days)',f:'paymentTermsDefault'},
        ].map(({l,f}) => (
          <div key={f} className="flex items-center gap-3">
            <label className="text-sm text-[var(--color-text-2)] flex-1 min-w-0">{l}</label>
            <input defaultValue={String((biz.config as unknown as Record<string,unknown>)[f] ?? '')}
              onBlur={e => updateField(f, e.target.value)}
              className="w-40 border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm bg-[var(--color-surface)] text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30"/>
          </div>
        ))}
      </div>
    </div>
  )
}

// ── Categories tab ─────────────────────────────────────────────────────────
function CategoriesTab() {
  const { adminBusinesses, updateAdminBusiness } = useAppStore()
  const { toast } = useToast()
  const [bizId, setBizId] = useState(adminBusinesses[0]?.id ?? '')
  const biz = adminBusinesses.find(b => b.id === bizId)
  if (!biz) return null

  const updateList = (field: string, list: string[]) => {
    updateAdminBusiness({ ...biz, config: { ...biz.config, [field]: list } })
    toast('Saved', 'success')
  }

  const CategoryList = ({ field, label }: { field: string; label: string }) => {
    const list = ((biz.config as unknown as Record<string,unknown>)[field] as string[]) ?? []
    const [newItem, setNewItem] = useState('')
    return (
      <div className="card p-4 space-y-2">
        <div className="text-sm font-semibold text-[var(--color-text)]">{label}</div>
        <div className="flex flex-wrap gap-2">
          {list.map((item, i) => (
            <span key={i} className="flex items-center gap-1 text-xs bg-[var(--color-page-bg)] border border-[var(--color-border)] rounded-lg px-2.5 py-1">
              {item}
              <button onClick={() => updateList(field, list.filter((_,j) => j !== i))}
                className="text-[var(--color-muted)] hover:text-red-500 ml-1 font-bold">×</button>
            </span>
          ))}
        </div>
        <div className="flex gap-2">
          <input value={newItem} onChange={e => setNewItem(e.target.value)}
            placeholder="New category…"
            onKeyDown={e => { if (e.key === 'Enter' && newItem.trim()) { updateList(field, [...list, newItem.trim()]); setNewItem('') }}}
            className="flex-1 border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm bg-[var(--color-surface)] text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30"/>
          <button onClick={() => { if (newItem.trim()) { updateList(field, [...list, newItem.trim()]); setNewItem('') }}}
            className="px-3 py-2 bg-[var(--color-brand)] text-white text-sm rounded-xl hover:bg-[var(--color-brand-dark)]"><Plus size={14}/></button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl space-y-4">
      <select value={bizId} onChange={e => setBizId(e.target.value)}
        className="border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm bg-[var(--color-surface)] text-[var(--color-text)] focus:outline-none w-full max-w-xs">
        {adminBusinesses.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
      </select>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <CategoryList field="expenseCategories"   label="Expense Categories"   />
        <CategoryList field="incomeCategories"    label="Income Categories"    />
        <CategoryList field="vendorCategories"    label="Vendor Categories"    />
        <CategoryList field="employeeRoles"       label="Employee Roles"       />
        <CategoryList field="pettyCashCategories" label="Petty Cash Categories"/>
      </div>
    </div>
  )
}

// ── Branding tab ───────────────────────────────────────────────────────────
function BrandingTab() {
  const { adminBusinesses, updateAdminBusiness } = useAppStore()
  const { toast } = useToast()
  const [bizId, setBizId] = useState(adminBusinesses[0]?.id ?? '')
  const biz = adminBusinesses.find(b => b.id === bizId)
  if (!biz) return null

  const handleAccent = (val: string) => {
    updateAdminBusiness({ ...biz, accent: val })
    document.documentElement.style.setProperty('--color-brand', val)
    toast('Brand colour applied', 'success')
  }

  const handleLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      updateAdminBusiness({ ...biz, logoDataUrl: reader.result as string })
      toast('Logo uploaded')
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="max-w-lg space-y-4">
      <select value={bizId} onChange={e => setBizId(e.target.value)}
        className="border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm bg-[var(--color-surface)] text-[var(--color-text)] focus:outline-none w-full max-w-xs">
        {adminBusinesses.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
      </select>

      <div className="card p-5 space-y-4">
        <div>
          <label className="text-sm font-semibold text-[var(--color-text)] block mb-2">Brand Accent Colour</label>
          <div className="flex items-center gap-3">
            <input type="color" value={biz.accent} onChange={e => handleAccent(e.target.value)}
              className="w-10 h-10 rounded-xl cursor-pointer border border-[var(--color-border)]"/>
            <span className="text-sm font-mono text-[var(--color-text)]">{biz.accent}</span>
          </div>
          <p className="text-xs text-[var(--color-muted)] mt-1">Changes apply instantly across the app.</p>
        </div>

        <div>
          <label className="text-sm font-semibold text-[var(--color-text)] block mb-2">Logo Upload</label>
          <input type="file" accept="image/*" onChange={handleLogo}
            className="text-sm text-[var(--color-text-2)] file:mr-3 file:px-3 file:py-1.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[var(--color-brand)] file:text-white hover:file:bg-[var(--color-brand-dark)]"/>
          {biz.logoDataUrl && (
            <div className="mt-2 p-2 bg-black rounded-xl inline-flex">
              <img src={biz.logoDataUrl} alt="logo" className="h-10 w-auto object-contain"/>
            </div>
          )}
          {bizId === 'tapout' && !biz.logoDataUrl && (
            <div className="mt-2 p-2 bg-black rounded-xl inline-flex">
              <img src="/Logo.png" alt="Tapout Fitness" className="h-10 w-auto object-contain"/>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

// ── Dashboard Layout tab ───────────────────────────────────────────────────
function DashboardLayoutTab() {
  const { widgetConfig, setWidgetConfig } = useAppStore()
  const { toast } = useToast()

  const toggle = (id: string) => {
    setWidgetConfig(widgetConfig.map(w => w.id === id ? { ...w, visible: !w.visible } : w))
    toast('Widget visibility updated', 'info')
  }

  return (
    <div className="max-w-lg space-y-3">
      <p className="text-sm text-[var(--color-muted)]">Toggle which widgets are shown on the Dashboard.</p>
      {widgetConfig.map(w => (
        <div key={w.id} className="card p-3 flex items-center gap-3">
          <GripVertical size={15} className="text-[var(--color-muted)] flex-shrink-0"/>
          <span className="flex-1 text-sm text-[var(--color-text)] font-medium">{w.label}</span>
          <button onClick={() => toggle(w.id)}
            className={`p-2 rounded-xl transition-colors ${w.visible ? 'text-emerald-600 hover:bg-emerald-50' : 'text-[var(--color-muted)] hover:bg-[var(--color-border)]'}`}>
            {w.visible ? <Eye size={15}/> : <EyeOff size={15}/>}
          </button>
        </div>
      ))}
    </div>
  )
}

// ── Users tab ─────────────────────────────────────────────────────────────
function UsersTab() {
  const { users, addUser, updateUser, deleteUser } = useAppStore()
  const { toast } = useToast()
  const [open, setOpen]       = useState(false)
  const [editing, setEditing] = useState<AppUser | null>(null)
  const [form, setForm]       = useState({ name:'', email:'', role: 'viewer' as 'admin'|'viewer' })
  const f = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm(p => ({ ...p, [k]: e.target.value }))

  const handleSave = () => {
    if (!form.name) { toast('Name required','error'); return }
    if (editing) {
      updateUser({ ...editing, ...form })
      toast('User updated')
    } else {
      addUser({ id: uid(), ...form })
      toast('User added')
    }
    setOpen(false)
  }

  return (
    <div className="max-w-lg space-y-4">
      <div className="flex justify-end">
        <button onClick={() => { setEditing(null); setForm({ name:'', email:'', role:'viewer' }); setOpen(true) }}
          className="flex items-center gap-2 px-4 py-2.5 bg-[var(--color-brand)] text-white text-sm font-semibold rounded-xl hover:bg-[var(--color-brand-dark)] transition-all active:scale-[0.98]">
          <Plus size={15}/> Add User
        </button>
      </div>
      <div className="space-y-2">
        {users.map(u => (
          <div key={u.id} className="card p-3 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-[var(--color-brand)] flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
              {u.name.slice(0,1).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm text-[var(--color-text)]">{u.name}</div>
              <div className="text-xs text-[var(--color-muted)]">{u.email}</div>
            </div>
            <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${u.role === 'admin' ? 'bg-blue-50 text-blue-700 border-blue-200' : 'bg-gray-100 text-gray-500 border-gray-200'}`}>{u.role}</span>
            <div className="flex gap-1">
              <button onClick={() => { setEditing(u); setForm({ name:u.name, email:u.email, role:u.role }); setOpen(true) }}
                className="p-1.5 text-[var(--color-muted)] hover:text-[var(--color-brand)] rounded-xl hover:bg-[var(--color-border)] transition-colors"><Pencil size={14}/></button>
              <button onClick={() => { deleteUser(u.id); toast('User removed','info') }}
                className="p-1.5 text-[var(--color-muted)] hover:text-red-500 rounded-xl hover:bg-red-50 transition-colors"><Trash2 size={14}/></button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit User' : 'Add User'}>
        <div className="space-y-3">
          {[{l:'Name',k:'name'},{l:'Email',k:'email'}].map(({l,k}) => (
            <div key={k}>
              <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">{l}</label>
              <input value={(form as Record<string,string>)[k]} onChange={f(k as keyof typeof form)}
                className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm bg-[var(--color-surface)] text-[var(--color-text)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30"/>
            </div>
          ))}
          <div>
            <label className="text-xs font-medium text-[var(--color-text-2)] block mb-1">Role</label>
            <select value={form.role} onChange={f('role')} className="w-full border border-[var(--color-border)] rounded-xl px-3 py-2.5 text-sm bg-[var(--color-surface)] text-[var(--color-text)] focus:outline-none">
              <option value="admin">Admin</option><option value="viewer">Viewer</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setOpen(false)} className="flex-1 py-2.5 text-sm border border-[var(--color-border)] rounded-xl hover:bg-[var(--color-border)] text-[var(--color-text-2)] transition-colors">Cancel</button>
            <button onClick={handleSave} className="flex-1 py-2.5 text-sm font-semibold bg-[var(--color-brand)] text-white rounded-xl hover:bg-[var(--color-brand-dark)] transition-colors">Save</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

// ── Data Tools tab ─────────────────────────────────────────────────────────
function DataToolsTab() {
  const { exportAllData, importData, resetToSeed } = useAppStore()
  const { toast } = useToast()
  const [confirmReset, setConfirmReset] = useState(false)

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => { importData(reader.result as string); toast('Data imported successfully') }
    reader.readAsText(file)
  }

  return (
    <div className="max-w-lg space-y-4">
      {[
        { label:'Export All Data', desc:'Download all records as a JSON file for backup or migration.', icon:<Download size={18}/>, action:() => { exportAllData(); toast('Export started') }, variant:'blue' },
        { label:'Import JSON',     desc:'Import a previously exported JSON file. This merges with existing data.', icon:<Upload size={18}/>, action:undefined, variant:'blue' },
        { label:'Reset Demo Data', desc:'Restore all data to the original seed dataset. All your edits will be lost.', icon:<RotateCcw size={18}/>, action:() => setConfirmReset(true), variant:'red' },
      ].map(item => (
        <div key={item.label} className="card p-4 flex items-start gap-4">
          <span className={`p-2.5 rounded-xl flex-shrink-0 ${item.variant === 'red' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>{item.icon}</span>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-[var(--color-text)] text-sm">{item.label}</div>
            <div className="text-xs text-[var(--color-muted)] mt-0.5">{item.desc}</div>
            {item.action ? (
              <button onClick={item.action}
                className={`mt-3 px-4 py-2 text-xs font-semibold rounded-xl transition-colors active:scale-[0.98]
                  ${item.variant === 'red' ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)]'}`}>
                {item.label}
              </button>
            ) : (
              <label className="mt-3 inline-flex px-4 py-2 text-xs font-semibold rounded-xl cursor-pointer transition-colors active:scale-[0.98] bg-[var(--color-brand)] text-white hover:bg-[var(--color-brand-dark)]">
                Choose File
                <input type="file" accept=".json" onChange={handleImport} className="sr-only"/>
              </label>
            )}
          </div>
        </div>
      ))}

      <ConfirmDialog open={confirmReset} onClose={() => setConfirmReset(false)}
        onConfirm={() => { resetToSeed(); toast('Demo data reset to seed', 'info') }}
        title="Reset Demo Data"
        message="This will erase all your edits and restore the original demo dataset. This cannot be undone."
        danger confirmLabel="Reset Everything"/>
    </div>
  )
}


