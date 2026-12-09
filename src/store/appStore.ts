import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import SEED from '@/data/seed'
import type {
  BusinessId, LedgerAccount, Vendor, Customer, BankAccount,
  Sale, Receipt, Inflow, Outflow, BankStatement,
  Employee, Payroll, PettyCashEntry, DateRange,
  AppUser, AuditEntry, AdminBusiness, AdminBranch,
  WidgetConfig, UndoAction, AuditStamp,
} from '@/types'

// Allow callers to omit AuditStamp fields — the store stamps them at save time
type Input<T extends AuditStamp> = Omit<T, keyof AuditStamp> & Partial<AuditStamp>
import { resolveDateRange } from '@/utils/dateRange'
import { format } from 'date-fns'
import { BUSINESSES, BUSINESS_CONFIG } from '@/config/businesses'

// ── helpers ────────────────────────────────────────────────────────────────
export function uid() { return Math.random().toString(36).slice(2, 10) }

/** Current ISO UTC timestamp — stamped at save time, never at form-open time */
export function nowIso(): string { return new Date().toISOString() }

/** Build an AuditStamp for a new record */
export function mkStamp(userId: string): import('@/types').AuditStamp {
  const t = nowIso()
  return { createdAt: t, createdBy: userId, updatedAt: t, updatedBy: userId }
}

/** Build an updatedAt/updatedBy patch for an existing record */
export function mkUpdate(userId: string): Pick<import('@/types').AuditStamp, 'updatedAt' | 'updatedBy'> {
  return { updatedAt: nowIso(), updatedBy: userId }
}

const DEFAULT_WIDGETS: WidgetConfig[] = [
  { id: 'kpi-row',      label: 'KPI Cards',          visible: true,  col: 3 },
  { id: 'sales-chart',  label: 'Sales Chart',         visible: true,  col: 2 },
  { id: 'expense-donut',label: 'Expense Breakdown',   visible: true,  col: 1 },
  { id: 'inflow-bar',   label: 'Inflow vs Outflow',   visible: true,  col: 2 },
  { id: 'recent-tx',    label: 'Recent Transactions', visible: true,  col: 1 },
  { id: 'funnel',       label: 'Collections Funnel',  visible: true,  col: 2 },
  { id: 'gauge-petty',  label: 'Petty Cash Gauge',    visible: true,  col: 1 },
  { id: 'gauge-payroll',label: 'Payroll Gauge',        visible: true,  col: 1 },
  { id: 'branch-table', label: 'Branch Performance',  visible: true,  col: 3 },
  { id: 'alerts',       label: 'Alerts',               visible: true,  col: 1 },
]

const DEFAULT_USERS: AppUser[] = [
  { id: 'u1', name: 'Admin',  email: 'admin@tapout.in',  role: 'admin'  },
  { id: 'u2', name: 'Viewer', email: 'viewer@tapout.in', role: 'viewer' },
]

// ── State shape ────────────────────────────────────────────────────────────
interface AppState {
  // Auth
  currentUser: AppUser
  users: AppUser[]
  loggedIn: boolean

  // Selection
  selectedBusinessId: BusinessId | 'all'
  selectedBranchId: string | 'all'
  dateRangeOption: string
  customDateRange: { from: string; to: string }
  activeDateRange: DateRange

  // UI
  darkMode: boolean
  sidebarCollapsed: boolean
  widgetConfig: WidgetConfig[]

  // Demo / Presentation modes
  demoMode: boolean
  presentationMode: boolean
  goalTargets: import('@/types').GoalTarget[]

  // Audit
  auditLog: AuditEntry[]

  // Undo stack (ephemeral — not persisted)
  undoStack: UndoAction[]

  // Admin businesses / branches (overrides seed BUSINESSES)
  adminBusinesses: AdminBusiness[]
  adminBranches: AdminBranch[]

  // Data
  ledgerAccounts: LedgerAccount[]
  vendors: Vendor[]
  customers: Customer[]
  bankAccounts: BankAccount[]
  sales: Sale[]
  receipts: Receipt[]
  inflows: Inflow[]
  outflows: Outflow[]
  bankStatements: BankStatement[]
  employees: Employee[]
  payroll: Payroll[]
  pettyCash: PettyCashEntry[]

  // ── Actions ──
  login:  (user: AppUser) => void
  logout: () => void

  setSelectedBusiness: (id: BusinessId | 'all') => void
  setSelectedBranch:   (id: string | 'all') => void
  setDateRange: (option: string, custom?: { from: string; to: string }) => void
  toggleDarkMode: () => void
  setSidebarCollapsed: (v: boolean) => void
  setWidgetConfig: (cfg: WidgetConfig[]) => void
  setDemoMode: (v: boolean) => void
  setPresentationMode: (v: boolean) => void
  updateGoalTarget: (g: import('@/types').GoalTarget) => void

  // Audit
  pushAudit: (entry: Omit<AuditEntry, 'id' | 'ts' | 'userId' | 'userName'>) => void

  // Undo
  pushUndo: (action: Omit<UndoAction, 'id' | 'ts'>) => void
  popUndo:  (id: string) => void

  // Admin
  addAdminBusiness:    (b: AdminBusiness)  => void
  updateAdminBusiness: (b: AdminBusiness)  => void
  deleteAdminBusiness: (id: string)        => void
  addAdminBranch:      (b: AdminBranch)    => void
  updateAdminBranch:   (b: AdminBranch)    => void
  deleteAdminBranch:   (id: string)        => void
  addUser:    (u: AppUser) => void
  updateUser: (u: AppUser) => void
  deleteUser: (id: string) => void

  // CRUD — data
  addSale:    (s: Input<Sale>)    => void
  updateSale: (s: Sale)    => void
  deleteSale: (id: string) => void

  addReceipt:    (r: Input<Receipt>)    => void
  updateReceipt: (r: Receipt)    => void
  deleteReceipt: (id: string)    => void

  addInflow:    (i: Input<Inflow>)    => void
  updateInflow: (i: Inflow)    => void
  deleteInflow: (id: string)   => void

  addOutflow:    (o: Input<Outflow>)    => void
  updateOutflow: (o: Outflow)    => void
  deleteOutflow: (id: string)    => void

  addLedgerAccount:    (la: Input<LedgerAccount>)    => void
  updateLedgerAccount: (la: LedgerAccount)    => void
  deleteLedgerAccount: (id: string)           => void

  addVendor:    (v: Input<Vendor>)    => void
  updateVendor: (v: Vendor)    => void
  deleteVendor: (id: string)   => void

  addCustomer:    (c: Input<Customer>)    => void
  updateCustomer: (c: Customer)    => void
  deleteCustomer: (id: string)     => void

  addBankAccount:    (ba: Input<BankAccount>)    => void
  updateBankAccount: (ba: BankAccount)    => void
  deleteBankAccount: (id: string)         => void

  addEmployee:    (e: Input<Employee>)    => void
  updateEmployee: (e: Employee)    => void
  deleteEmployee: (id: string)     => void

  processPayroll:   (month: string, businessId: BusinessId | 'all', branchId: string | 'all') => void
  updatePayrollRow: (p: Payroll) => void
  deletePayrollRow: (id: string) => void

  addPettyCash:    (pc: Input<PettyCashEntry>)    => void
  updatePettyCash: (pc: PettyCashEntry)    => void
  deletePettyCash: (id: string)            => void

  matchBankStatement:   (statementId: string, bookEntryId: string) => void
  unmatchBankStatement: (statementId: string)                       => void
  markReconciled:       (statementId: string)                       => void

  exportAllData:    () => void
  importData:       (json: string) => void
  resetToSeed:      () => void
}

// ── Build initial adminBusinesses from BUSINESSES config ──────────────────
const initialAdminBusinesses: AdminBusiness[] = BUSINESSES.map(b => ({
  id:           b.id as string,
  name:         b.name,
  shortCode:    b.name.slice(0, 2).toUpperCase(),
  accent:       b.accent,
  accentText:   b.accentText,
  industryType: (b.id === 'tapout' ? 'gym' : b.id === 'urbanthread' ? 'clothing' : 'supplements') as 'gym' | 'clothing' | 'supplements' | 'custom',
  currency:     'INR',
  config:       (BUSINESS_CONFIG[b.id] ?? BUSINESS_CONFIG.tapout) as import('@/types').BusinessConfig,
}))

const initialAdminBranches: AdminBranch[] = BUSINESSES.flatMap(b =>
  b.branches.map((br, i) => ({
    id:         br.id,
    businessId: b.id,
    name:       br.name,
    city:       br.name,
    manager:    '',
    status:     'Active' as const,
    sortOrder:  i,
  }))
)

const initialDateRange = resolveDateRange('This Month')

// ── Zustand store ─────────────────────────────────────────────────────────
export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Auth
      currentUser: DEFAULT_USERS[0],
      users:       DEFAULT_USERS,
      loggedIn:    false,

      // Selection
      selectedBusinessId: 'tapout',
      selectedBranchId:   'all',
      dateRangeOption:    'This Month',
      customDateRange:    { from: initialDateRange.from, to: initialDateRange.to },
      activeDateRange:    initialDateRange,

      // UI
      darkMode:         false,
      sidebarCollapsed: false,
      widgetConfig:     DEFAULT_WIDGETS,

      // Demo / Presentation
      demoMode:         false,
      presentationMode: false,
      goalTargets:      [],

      // Audit
      auditLog: [],

      // Undo (ephemeral — reset on rehydrate)
      undoStack: [],

      // Admin
      adminBusinesses: initialAdminBusinesses,
      adminBranches:   initialAdminBranches,

      // Seed data
      ...SEED,

      // ── Auth ──────────────────────────────────────────────────────────
      login:  (user)  => set({ currentUser: user, loggedIn: true }),
      logout: ()      => set({ loggedIn: false }),

      // ── UI ────────────────────────────────────────────────────────────
      setSelectedBusiness: (id) => set({ selectedBusinessId: id, selectedBranchId: 'all' }),
      setSelectedBranch:   (id) => set({ selectedBranchId: id }),

      setDateRange: (option, custom) => {
        const range = resolveDateRange(option as Parameters<typeof resolveDateRange>[0], custom)
        set({ dateRangeOption: option, customDateRange: custom ?? { from: range.from, to: range.to }, activeDateRange: range })
      },

      toggleDarkMode:     ()  => set(st => ({ darkMode: !st.darkMode })),
      setSidebarCollapsed:(v) => set({ sidebarCollapsed: v }),
      setWidgetConfig:    (cfg)=> set({ widgetConfig: cfg }),
      setDemoMode:        (v) => set({ demoMode: v }),
      setPresentationMode:(v) => set({ presentationMode: v }),
      updateGoalTarget:   (g) => set(st => ({
        goalTargets: st.goalTargets.some(x => x.businessId === g.businessId)
          ? st.goalTargets.map(x => x.businessId === g.businessId ? g : x)
          : [...st.goalTargets, g],
      })),

      // ── Audit ─────────────────────────────────────────────────────────
      pushAudit: (entry) => {
        const { currentUser } = get()
        set(st => ({
          auditLog: [
            { ...entry, id: uid(), ts: nowIso(), userId: currentUser.id, userName: currentUser.name },
            ...st.auditLog.slice(0, 999),   // keep 1 000 entries
          ],
        }))
      },

      // ── Undo ──────────────────────────────────────────────────────────
      pushUndo: (action) => set(st => ({
        undoStack: [{ ...action, id: uid(), ts: Date.now() }, ...st.undoStack.slice(0, 19)],
      })),
      popUndo: (id) => set(st => ({ undoStack: st.undoStack.filter(u => u.id !== id) })),

      // ── Admin ─────────────────────────────────────────────────────────
      addAdminBusiness:    (b)  => set(st => ({ adminBusinesses: [...st.adminBusinesses, b] })),
      updateAdminBusiness: (b)  => set(st => ({ adminBusinesses: st.adminBusinesses.map(x => x.id === b.id ? b : x) })),
      deleteAdminBusiness: (id) => set(st => ({ adminBusinesses: st.adminBusinesses.filter(x => x.id !== id) })),

      addAdminBranch:    (b)  => set(st => ({ adminBranches: [...st.adminBranches, b] })),
      updateAdminBranch: (b)  => set(st => ({ adminBranches: st.adminBranches.map(x => x.id === b.id ? b : x) })),
      deleteAdminBranch: (id) => set(st => ({ adminBranches: st.adminBranches.filter(x => x.id !== id) })),

      addUser:    (u)  => set(st => ({ users: [...st.users,  u] })),
      updateUser: (u)  => set(st => ({ users: st.users.map(x => x.id === u.id ? u : x) })),
      deleteUser: (id) => set(st => ({ users: st.users.filter(x => x.id !== id) })),

      // ── Data CRUD (with audit) ─────────────────────────────────────────
      addSale: (s) => {
        const stamped = { ...s, ...mkStamp(get().currentUser.id) }
        set(st => ({ sales: [...st.sales, stamped] }))
        get().pushAudit({ entity: 'Sale', entityId: s.id, entityLabel: s.invoiceNo, action: 'create' })
      },
      updateSale: (s) => {
        const prev = get().sales.find(x => x.id === s.id)
        const stamped = { ...s, ...mkUpdate(get().currentUser.id) }
        set(st => ({ sales: st.sales.map(x => x.id === s.id ? stamped : x) }))
        get().pushAudit({ entity: 'Sale', entityId: s.id, entityLabel: s.invoiceNo, action: 'update', undoSnapshot: prev })
      },
      deleteSale: (id) => {
        const prev = get().sales.find(x => x.id === id)
        set(st => ({ sales: st.sales.filter(x => x.id !== id) }))
        if (prev) {
          get().pushAudit({ entity: 'Sale', entityId: id, entityLabel: prev.invoiceNo, action: 'delete', undoSnapshot: prev })
          get().pushUndo({ label: `Delete sale ${prev.invoiceNo}`, undo: () => get().addSale(prev) })
        }
      },

      addReceipt: (r) =>
        set(st => {
          const stamped = { ...r, ...mkStamp(get().currentUser.id) } as Receipt
          const sales = st.sales.map(s => {
            if (s.id !== stamped.saleId) return s
            const paid = s.paidAmount + stamped.amount
            const status: 'Paid' | 'Partial' | 'Unpaid' = paid >= s.total ? 'Paid' : paid > 0 ? 'Partial' : 'Unpaid'
            return { ...s, paidAmount: paid, status }
          })
          get().pushAudit({ entity: 'Receipt', entityId: stamped.id, entityLabel: stamped.invoiceNo, action: 'create' })
          return { receipts: [...st.receipts, stamped], sales }
        }),
      updateReceipt: (r) => {
        const prev = get().receipts.find(x => x.id === r.id)
        set(st => ({ receipts: st.receipts.map(x => x.id === r.id ? r : x) }))
        get().pushAudit({ entity: 'Receipt', entityId: r.id, entityLabel: r.invoiceNo, action: 'update', undoSnapshot: prev })
      },
      deleteReceipt: (id) => {
        const prev = get().receipts.find(x => x.id === id)
        set(st => ({ receipts: st.receipts.filter(x => x.id !== id) }))
        if (prev) {
          get().pushAudit({ entity: 'Receipt', entityId: id, entityLabel: prev.invoiceNo, action: 'delete', undoSnapshot: prev })
          get().pushUndo({ label: `Delete receipt ${prev.invoiceNo}`, undo: () => set(st => ({ receipts: [...st.receipts, prev!] })) })
        }
      },

      addInflow:    (i)  => { const stamped = { ...i, ...mkStamp(get().currentUser.id) } as Inflow; set(st => ({ inflows: [...st.inflows, stamped] })); get().pushAudit({ entity:'Inflow',  entityId:i.id, entityLabel:i.description, action:'create' }) },
      updateInflow: (i) => { const s = { ...i, ...mkUpdate(get().currentUser.id) }; set(st => ({ inflows: st.inflows.map(x => x.id===s.id?s:x) })); get().pushAudit({ entity:'Inflow',  entityId:i.id, entityLabel:i.description, action:'update' }) },
      deleteInflow: (id) => {
        const prev = get().inflows.find(x=>x.id===id)
        set(st => ({ inflows: st.inflows.filter(x=>x.id!==id) }))
        if(prev){ get().pushAudit({ entity:'Inflow', entityId:id, entityLabel:prev.description, action:'delete', undoSnapshot:prev }); get().pushUndo({ label:`Delete inflow: ${prev.description}`, undo:()=>set(st=>({inflows:[...st.inflows,prev!]})) }) }
      },

      addOutflow:    (o)  => { const stamped = { ...o, ...mkStamp(get().currentUser.id) } as Outflow; set(st => ({ outflows: [...st.outflows, stamped] })); get().pushAudit({ entity:'Outflow', entityId:o.id, entityLabel:o.description, action:'create' }) },
      updateOutflow: (o) => { const s = { ...o, ...mkUpdate(get().currentUser.id) }; set(st => ({ outflows: st.outflows.map(x => x.id===s.id?s:x) })); get().pushAudit({ entity:'Outflow', entityId:o.id, entityLabel:o.description, action:'update' }) },
      deleteOutflow: (id) => {
        const prev = get().outflows.find(x=>x.id===id)
        set(st => ({ outflows: st.outflows.filter(x=>x.id!==id) }))
        if(prev){ get().pushAudit({ entity:'Outflow', entityId:id, entityLabel:prev.description, action:'delete', undoSnapshot:prev }); get().pushUndo({ label:`Delete outflow: ${prev.description}`, undo:()=>set(st=>({outflows:[...st.outflows,prev!]})) }) }
      },

      addLedgerAccount:    (la)  => { const s = { ...la, ...mkStamp(get().currentUser.id) } as LedgerAccount; set(st=>({ledgerAccounts:[...st.ledgerAccounts,s]})); get().pushAudit({entity:'LedgerAccount',entityId:la.id,entityLabel:la.name,action:'create'}) },
      updateLedgerAccount: (la) => { const s = { ...la, ...mkUpdate(get().currentUser.id) }; set(st=>({ledgerAccounts:st.ledgerAccounts.map(x=>x.id===s.id?s:x)})); get().pushAudit({entity:'LedgerAccount',entityId:la.id,entityLabel:la.name,action:'update'}) },
      deleteLedgerAccount: (id)  => {
        const prev=get().ledgerAccounts.find(x=>x.id===id)
        set(st=>({ledgerAccounts:st.ledgerAccounts.filter(x=>x.id!==id)}))
        if(prev){ get().pushAudit({entity:'LedgerAccount',entityId:id,entityLabel:prev.name,action:'delete',undoSnapshot:prev}); get().pushUndo({label:`Delete account: ${prev.name}`,undo:()=>set(st=>({ledgerAccounts:[...st.ledgerAccounts,prev!]}))}) }
      },

      addVendor:    (v)  => { const s = { ...v, ...mkStamp(get().currentUser.id) } as Vendor; set(st=>({vendors:[...st.vendors,s]})); get().pushAudit({entity:'Vendor',entityId:v.id,entityLabel:v.name,action:'create'}) },
      updateVendor: (v) => { const s = { ...v, ...mkUpdate(get().currentUser.id) }; set(st=>({vendors:st.vendors.map(x=>x.id===s.id?s:x)})); get().pushAudit({entity:'Vendor',entityId:v.id,entityLabel:v.name,action:'update'}) },
      deleteVendor: (id) => {
        const prev=get().vendors.find(x=>x.id===id)
        set(st=>({vendors:st.vendors.filter(x=>x.id!==id)}))
        if(prev){ get().pushAudit({entity:'Vendor',entityId:id,entityLabel:prev.name,action:'delete',undoSnapshot:prev}); get().pushUndo({label:`Delete vendor: ${prev.name}`,undo:()=>set(st=>({vendors:[...st.vendors,prev!]}))}) }
      },

      addCustomer:    (c)  => { const s = { ...c, ...mkStamp(get().currentUser.id) } as Customer; set(st=>({customers:[...st.customers,s]})); get().pushAudit({entity:'Customer',entityId:c.id,entityLabel:c.name,action:'create'}) },
      updateCustomer: (c) => { const s = { ...c, ...mkUpdate(get().currentUser.id) }; set(st=>({customers:st.customers.map(x=>x.id===s.id?s:x)})); get().pushAudit({entity:'Customer',entityId:c.id,entityLabel:c.name,action:'update'}) },
      deleteCustomer: (id) => {
        const prev=get().customers.find(x=>x.id===id)
        set(st=>({customers:st.customers.filter(x=>x.id!==id)}))
        if(prev){ get().pushAudit({entity:'Customer',entityId:id,entityLabel:prev.name,action:'delete',undoSnapshot:prev}); get().pushUndo({label:`Delete customer: ${prev.name}`,undo:()=>set(st=>({customers:[...st.customers,prev!]}))}) }
      },

      addBankAccount:    (ba)  => { const s = { ...ba, ...mkStamp(get().currentUser.id) } as BankAccount; set(st=>({bankAccounts:[...st.bankAccounts,s]})); get().pushAudit({entity:'BankAccount',entityId:ba.id,entityLabel:ba.bankName,action:'create'}) },
      updateBankAccount: (ba) => { const s = { ...ba, ...mkUpdate(get().currentUser.id) }; set(st=>({bankAccounts:st.bankAccounts.map(x=>x.id===s.id?s:x)})); get().pushAudit({entity:'BankAccount',entityId:ba.id,entityLabel:ba.bankName,action:'update'}) },
      deleteBankAccount: (id)  => {
        const prev=get().bankAccounts.find(x=>x.id===id)
        set(st=>({bankAccounts:st.bankAccounts.filter(x=>x.id!==id)}))
        if(prev){ get().pushAudit({entity:'BankAccount',entityId:id,entityLabel:prev.bankName,action:'delete',undoSnapshot:prev}); get().pushUndo({label:`Delete bank: ${prev.bankName}`,undo:()=>set(st=>({bankAccounts:[...st.bankAccounts,prev!]}))}) }
      },

      addEmployee:    (e)  => { const stamped = { ...e, ...mkStamp(get().currentUser.id) } as Employee; set(st=>({employees:[...st.employees,stamped]})); get().pushAudit({entity:'Employee',entityId:e.id,entityLabel:e.name,action:'create'}) },
      updateEmployee: (e) => { const s = { ...e, ...mkUpdate(get().currentUser.id) }; set(st=>({employees:st.employees.map(x=>x.id===s.id?s:x)})); get().pushAudit({entity:'Employee',entityId:e.id,entityLabel:e.name,action:'update'}) },
      deleteEmployee: (id) => {
        const prev=get().employees.find(x=>x.id===id)
        set(st=>({employees:st.employees.filter(x=>x.id!==id)}))
        if(prev){ get().pushAudit({entity:'Employee',entityId:id,entityLabel:prev.name,action:'delete',undoSnapshot:prev}); get().pushUndo({label:`Delete employee: ${prev.name}`,undo:()=>set(st=>({employees:[...st.employees,prev!]}))}) }
      },

      processPayroll: (month, businessId, branchId) =>
        set(st => {
          const today = format(new Date(), 'yyyy-MM-dd')
          const updated = st.payroll.map(p => {
            if (p.month !== month) return p
            if (businessId !== 'all' && p.businessId !== businessId) return p
            if (branchId   !== 'all' && p.branchId   !== branchId)   return p
            if (p.status === 'Paid') return p
            return { ...p, status: 'Paid' as const, paidDate: today }
          })
          const justPaid = updated.filter(p =>
            p.month === month && p.status === 'Paid' &&
            !st.payroll.find(op => op.id === p.id && op.status === 'Paid')
          )
          const stamp = mkStamp(get().currentUser.id)
          const newOutflows = justPaid.map(p => ({
            id: 'of-sal-' + uid(), businessId: p.businessId, branchId: p.branchId, date: today,
            description: `Salary – ${p.employeeName} – ${p.month}`, amount: p.netPay,
            category: 'Salary', mode: 'Bank' as const,
            ...stamp,
          }))
          return { payroll: updated, outflows: [...st.outflows, ...newOutflows] }
        }),

      updatePayrollRow: (p)  => { set(st=>({payroll:st.payroll.map(x=>x.id===p.id?p:x)})); get().pushAudit({entity:'Payroll',entityId:p.id,entityLabel:p.employeeName,action:'update'}) },
      deletePayrollRow: (id) => {
        const prev=get().payroll.find(x=>x.id===id)
        set(st=>({payroll:st.payroll.filter(x=>x.id!==id)}))
        if(prev){ get().pushAudit({entity:'Payroll',entityId:id,entityLabel:prev.employeeName,action:'delete',undoSnapshot:prev}); get().pushUndo({label:`Delete payroll: ${prev.employeeName}`,undo:()=>set(st=>({payroll:[...st.payroll,prev!]}))}) }
      },

      addPettyCash:    (pc)  => { const stamped = { ...pc, ...mkStamp(get().currentUser.id) } as PettyCashEntry; set(st=>({pettyCash:[...st.pettyCash,stamped]})); get().pushAudit({entity:'PettyCash',entityId:pc.id,entityLabel:pc.description,action:'create'}) },
      updatePettyCash: (pc) => { const s = { ...pc, ...mkUpdate(get().currentUser.id) }; set(st=>({pettyCash:st.pettyCash.map(x=>x.id===s.id?s:x)})); get().pushAudit({entity:'PettyCash',entityId:pc.id,entityLabel:pc.description,action:'update'}) },
      deletePettyCash: (id)  => {
        const prev=get().pettyCash.find(x=>x.id===id)
        set(st=>({pettyCash:st.pettyCash.filter(x=>x.id!==id)}))
        if(prev){ get().pushAudit({entity:'PettyCash',entityId:id,entityLabel:prev.description,action:'delete',undoSnapshot:prev}); get().pushUndo({label:`Delete petty cash: ${prev.description}`,undo:()=>set(st=>({pettyCash:[...st.pettyCash,prev!]}))}) }
      },

      matchBankStatement: (sid, bid) => set(st=>({ bankStatements: st.bankStatements.map(bs => bs.id===sid ? {...bs,matched:true,matchedWith:bid} : bs) })),
      unmatchBankStatement: (sid)    => set(st=>({ bankStatements: st.bankStatements.map(bs => bs.id===sid ? {...bs,matched:false,matchedWith:undefined} : bs) })),
      markReconciled:       (sid)    => set(st=>({ bankStatements: st.bankStatements.map(bs => bs.id===sid ? {...bs,matched:true} : bs) })),

      // ── Data tools ────────────────────────────────────────────────────
      exportAllData: () => {
        const st = get()
        const data = { sales:st.sales, receipts:st.receipts, inflows:st.inflows, outflows:st.outflows, employees:st.employees, payroll:st.payroll, pettyCash:st.pettyCash, vendors:st.vendors, customers:st.customers, ledgerAccounts:st.ledgerAccounts, bankAccounts:st.bankAccounts, bankStatements:st.bankStatements }
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
        const url  = URL.createObjectURL(blob)
        const a    = document.createElement('a'); a.href = url; a.download = 'accounts-export.json'; a.click()
        URL.revokeObjectURL(url)
      },
      importData: (json) => {
        try {
          const d = JSON.parse(json)
          set(st => ({ ...st, ...d }))
        } catch { /* ignore parse errors */ }
      },
      resetToSeed: () => set({
        ...SEED,
        auditLog:    [],
        undoStack:   [],
        selectedBusinessId: 'tapout',
        selectedBranchId:   'all',
        dateRangeOption:    'This Month',
        activeDateRange:    resolveDateRange('This Month'),
      }),
    }),
    {
      name: 'tapout-accounts-v3',
      version: 3,
      partialize: (st) => {
        // Don't persist the ephemeral undo stack
        const { undoStack: _, ...rest } = st
        return rest
      },
    }
  )
)

// ── Selectors ─────────────────────────────────────────────────────────────
export function useIsAdmin() {
  return useAppStore(st => st.currentUser.role === 'admin')
}

export function useFilteredData() {
  const store = useAppStore()
  const { selectedBusinessId, selectedBranchId, activeDateRange } = store

  function filter<T extends { businessId: string; branchId: string }>(arr: T[]) {
    return arr.filter(x =>
      (selectedBusinessId === 'all' || x.businessId === selectedBusinessId) &&
      (selectedBranchId   === 'all' || x.branchId   === selectedBranchId)
    )
  }

  return {
    ledgerAccounts: filter(store.ledgerAccounts),
    vendors:        filter(store.vendors),
    customers:      filter(store.customers),
    bankAccounts:   filter(store.bankAccounts),
    sales:          filter(store.sales),
    receipts:       filter(store.receipts),
    inflows:        filter(store.inflows),
    outflows:       filter(store.outflows),
    bankStatements: filter(store.bankStatements),
    employees:      filter(store.employees),
    payroll:        filter(store.payroll),
    pettyCash:      filter(store.pettyCash),
    activeDateRange,
  }
}

export function useAdminConfig(businessId: string) {
  return useAppStore(st => st.adminBusinesses.find(b => b.id === businessId))
}


