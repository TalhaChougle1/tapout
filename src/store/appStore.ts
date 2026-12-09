import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import SEED from '@/data/seed'
import type {
  BusinessId, LedgerAccount, Vendor, Customer, BankAccount,
  Sale, Receipt, Inflow, Outflow, BankStatement,
  Employee, Payroll, PettyCashEntry, DateRange
} from '@/types'
import { resolveDateRange } from '@/utils/dateRange'
import { format } from 'date-fns'

interface AppState {
  // Selection
  selectedBusinessId: BusinessId | 'all'
  selectedBranchId: string | 'all'
  dateRangeOption: string
  customDateRange: { from: string; to: string }
  activeDateRange: DateRange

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

  // Actions
  setSelectedBusiness: (id: BusinessId | 'all') => void
  setSelectedBranch: (id: string | 'all') => void
  setDateRange: (option: string, custom?: { from: string; to: string }) => void

  // CRUD
  addSale: (s: Sale) => void
  updateSale: (s: Sale) => void
  deleteSale: (id: string) => void
  addReceipt: (r: Receipt) => void
  updateReceipt: (r: Receipt) => void
  deleteReceipt: (id: string) => void
  addInflow: (i: Inflow) => void
  updateInflow: (i: Inflow) => void
  deleteInflow: (id: string) => void
  addOutflow: (o: Outflow) => void
  updateOutflow: (o: Outflow) => void
  deleteOutflow: (id: string) => void
  updatePayrollRow: (p: import('@/types').Payroll) => void
  deletePayrollRow: (id: string) => void
  addLedgerAccount: (la: LedgerAccount) => void
  updateLedgerAccount: (la: LedgerAccount) => void
  deleteLedgerAccount: (id: string) => void
  addVendor: (v: Vendor) => void
  updateVendor: (v: Vendor) => void
  deleteVendor: (id: string) => void
  addCustomer: (c: Customer) => void
  updateCustomer: (c: Customer) => void
  deleteCustomer: (id: string) => void
  addBankAccount: (ba: BankAccount) => void
  updateBankAccount: (ba: BankAccount) => void
  deleteBankAccount: (id: string) => void
  addEmployee: (e: Employee) => void
  updateEmployee: (e: Employee) => void
  deleteEmployee: (id: string) => void
  processPayroll: (month: string, businessId: BusinessId | 'all', branchId: string | 'all') => void
  addPettyCash: (pc: PettyCashEntry) => void
  updatePettyCash: (pc: PettyCashEntry) => void
  deletePettyCash: (id: string) => void
  matchBankStatement: (statementId: string, bookEntryId: string) => void
  unmatchBankStatement: (statementId: string) => void
  markReconciled: (statementId: string) => void
  resetToSeed: () => void
}

function uid() {
  return Math.random().toString(36).slice(2, 10)
}

const initialDateRange = resolveDateRange('This Month')

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      selectedBusinessId: 'tapout',
      selectedBranchId: 'all',
      dateRangeOption: 'This Month',
      customDateRange: { from: initialDateRange.from, to: initialDateRange.to },
      activeDateRange: initialDateRange,

      ...SEED,

      setSelectedBusiness: (id) =>
        set({ selectedBusinessId: id, selectedBranchId: 'all' }),

      setSelectedBranch: (id) => set({ selectedBranchId: id }),

      setDateRange: (option, custom) => {
        const range = resolveDateRange(
          option as Parameters<typeof resolveDateRange>[0],
          custom
        )
        set({
          dateRangeOption: option,
          customDateRange: custom ?? { from: range.from, to: range.to },
          activeDateRange: range,
        })
      },

      addSale: (s) => set((st) => ({ sales: [...st.sales, s] })),
      updateSale: (s) => set((st) => ({ sales: st.sales.map(x => x.id === s.id ? s : x) })),
      deleteSale: (id) => set((st) => ({ sales: st.sales.filter(x => x.id !== id) })),

      addReceipt: (r) =>
        set((st) => {
          const sales = st.sales.map(s => {
            if (s.id !== r.saleId) return s
            const paid = s.paidAmount + r.amount
            const status: 'Paid' | 'Partial' | 'Unpaid' = paid >= s.total ? 'Paid' : paid > 0 ? 'Partial' : 'Unpaid'
            return { ...s, paidAmount: paid, status }
          })
          return { receipts: [...st.receipts, r], sales }
        }),

      updateReceipt: (r) => set((st) => ({ receipts: st.receipts.map(x => x.id === r.id ? r : x) })),
      deleteReceipt: (id) => set((st) => ({ receipts: st.receipts.filter(x => x.id !== id) })),

      addInflow: (i) => set((st) => ({ inflows: [...st.inflows, i] })),
      updateInflow: (i) => set((st) => ({ inflows: st.inflows.map(x => x.id === i.id ? i : x) })),
      deleteInflow: (id) => set((st) => ({ inflows: st.inflows.filter(x => x.id !== id) })),
      addOutflow: (o) => set((st) => ({ outflows: [...st.outflows, o] })),
      updateOutflow: (o) => set((st) => ({ outflows: st.outflows.map(x => x.id === o.id ? o : x) })),
      deleteOutflow: (id) => set((st) => ({ outflows: st.outflows.filter(x => x.id !== id) })),

      addLedgerAccount: (la) => set((st) => ({ ledgerAccounts: [...st.ledgerAccounts, la] })),
      updateLedgerAccount: (la) => set((st) => ({ ledgerAccounts: st.ledgerAccounts.map(x => x.id === la.id ? la : x) })),
      deleteLedgerAccount: (id) => set((st) => ({ ledgerAccounts: st.ledgerAccounts.filter(x => x.id !== id) })),

      addVendor: (v) => set((st) => ({ vendors: [...st.vendors, v] })),
      updateVendor: (v) => set((st) => ({ vendors: st.vendors.map(x => x.id === v.id ? v : x) })),
      deleteVendor: (id) => set((st) => ({ vendors: st.vendors.filter(x => x.id !== id) })),

      addCustomer: (c) => set((st) => ({ customers: [...st.customers, c] })),
      updateCustomer: (c) => set((st) => ({ customers: st.customers.map(x => x.id === c.id ? c : x) })),
      deleteCustomer: (id) => set((st) => ({ customers: st.customers.filter(x => x.id !== id) })),

      addBankAccount: (ba) => set((st) => ({ bankAccounts: [...st.bankAccounts, ba] })),
      updateBankAccount: (ba) => set((st) => ({ bankAccounts: st.bankAccounts.map(x => x.id === ba.id ? ba : x) })),
      deleteBankAccount: (id) => set((st) => ({ bankAccounts: st.bankAccounts.filter(x => x.id !== id) })),

      addEmployee: (e) => set((st) => ({ employees: [...st.employees, e] })),
      updateEmployee: (e) => set((st) => ({ employees: st.employees.map(x => x.id === e.id ? e : x) })),
      deleteEmployee: (id) => set((st) => ({ employees: st.employees.filter(x => x.id !== id) })),

      processPayroll: (month, businessId, branchId) =>
        set((st) => {
          const today = format(new Date(), 'yyyy-MM-dd')
          const updated = st.payroll.map(p => {
            if (p.month !== month) return p
            if (businessId !== 'all' && p.businessId !== businessId) return p
            if (branchId !== 'all' && p.branchId !== branchId) return p
            if (p.status === 'Paid') return p
            return { ...p, status: 'Paid' as const, paidDate: today }
          })
          const paid = updated.filter(p =>
            p.month === month && p.status === 'Paid' &&
            !st.payroll.find(op => op.id === p.id && op.status === 'Paid')
          )
          const newOutflows: Outflow[] = paid.map(p => ({
            id: 'of-sal-' + uid(),
            businessId: p.businessId,
            branchId: p.branchId,
            date: today,
            description: `Salary – ${p.employeeName} – ${p.month}`,
            amount: p.netPay,
            category: 'Salary',
            mode: 'Bank' as const,
          }))
          return { payroll: updated, outflows: [...st.outflows, ...newOutflows] }
        }),

      updatePayrollRow: (p) => set((st) => ({ payroll: st.payroll.map(x => x.id === p.id ? p : x) })),
      deletePayrollRow: (id) => set((st) => ({ payroll: st.payroll.filter(x => x.id !== id) })),

      addPettyCash: (pc) => set((st) => ({ pettyCash: [...st.pettyCash, pc] })),
      updatePettyCash: (pc) => set((st) => ({ pettyCash: st.pettyCash.map(x => x.id === pc.id ? pc : x) })),
      deletePettyCash: (id) => set((st) => ({ pettyCash: st.pettyCash.filter(x => x.id !== id) })),

      matchBankStatement: (statementId, bookEntryId) =>
        set((st) => ({
          bankStatements: st.bankStatements.map(bs =>
            bs.id === statementId ? { ...bs, matched: true, matchedWith: bookEntryId } : bs
          ),
        })),

      unmatchBankStatement: (statementId) =>
        set((st) => ({
          bankStatements: st.bankStatements.map(bs =>
            bs.id === statementId ? { ...bs, matched: false, matchedWith: undefined } : bs
          ),
        })),

      markReconciled: (statementId) =>
        set((st) => ({
          bankStatements: st.bankStatements.map(bs =>
            bs.id === statementId ? { ...bs, matched: true } : bs
          ),
        })),

      resetToSeed: () =>
        set({
          ...SEED,
          selectedBusinessId: 'tapout',
          selectedBranchId: 'all',
          dateRangeOption: 'This Month',
          activeDateRange: resolveDateRange('This Month'),
        }),
    }),
    {
      name: 'tapout-accounts-store',
      version: 1,
    }
  )
)

// Selectors
export function useFilteredData() {
  const store = useAppStore()
  const { selectedBusinessId, selectedBranchId, activeDateRange } = store

  function matchBiz<T extends { businessId: string }>(arr: T[]) {
    if (selectedBusinessId === 'all') return arr
    return arr.filter(x => x.businessId === selectedBusinessId)
  }

  function matchBranch<T extends { branchId: string }>(arr: T[]) {
    if (selectedBranchId === 'all') return arr
    return arr.filter(x => x.branchId === selectedBranchId)
  }

  function filter<T extends { businessId: string; branchId: string }>(arr: T[]) {
    return matchBranch(matchBiz(arr))
  }

  return {
    ledgerAccounts: filter(store.ledgerAccounts),
    vendors: filter(store.vendors),
    customers: filter(store.customers),
    bankAccounts: filter(store.bankAccounts),
    sales: filter(store.sales),
    receipts: filter(store.receipts),
    inflows: filter(store.inflows),
    outflows: filter(store.outflows),
    bankStatements: filter(store.bankStatements),
    employees: filter(store.employees),
    payroll: filter(store.payroll),
    pettyCash: filter(store.pettyCash),
    activeDateRange,
  }
}
