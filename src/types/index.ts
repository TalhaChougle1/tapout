export type BusinessId = 'tapout' | 'urbanthread' | 'fuelnutrition'
export type BranchId = string

// ── Automatic audit timestamps (non-editable by users) ──────────────────────
export interface AuditStamp {
  createdAt:  string   // ISO UTC
  createdBy:  string   // user id or 'system'
  updatedAt:  string   // ISO UTC
  updatedBy:  string
}

export interface Business {
  id: BusinessId
  name: string
  accent: string
  accentText: string
  branches: Branch[]
}

export interface Branch {
  id: BranchId
  businessId: BusinessId
  name: string
}

// ---- Ledger / Account Master ----
export interface LedgerAccount extends AuditStamp {
  id: string
  businessId: BusinessId
  branchId: BranchId
  name: string
  type: 'Asset' | 'Liability' | 'Income' | 'Expense' | 'Equity'
  balance: number
  description?: string
}

export interface Vendor extends AuditStamp {
  id: string
  businessId: BusinessId
  branchId: BranchId
  name: string
  gstin: string
  pan: string
  contact: string
  email: string
  address: string
  paymentTerms: number
  bankName: string
  accountNo: string
  ifsc: string
  outstandingBalance: number
  category: string
}

export interface Customer extends AuditStamp {
  id: string
  businessId: BusinessId
  branchId: BranchId
  name: string
  contact: string
  email: string
  address: string
  joiningDate: string
  membershipType?: string
  status: 'Active' | 'Inactive' | 'Overdue'
  outstandingBalance: number
}

export interface BankAccount extends AuditStamp {
  id: string
  businessId: BusinessId
  branchId: BranchId
  bankName: string
  accountNo: string
  ifsc: string
  balance: number
  type: 'Current' | 'Savings'
}

// ---- Transactions ----
export type SaleStatus = 'Paid' | 'Partial' | 'Unpaid'
export type PaymentMode = 'Cash' | 'UPI' | 'Bank' | 'Cheque'

export interface SaleLineItem {
  description: string
  qty: number
  rate: number
  amount: number
}

export interface Sale extends AuditStamp {
  id: string
  businessId: BusinessId
  branchId: BranchId
  invoiceNo: string
  /** Editable transaction date (can be backdated) */
  date: string
  customerId: string
  customerName: string
  lineItems: SaleLineItem[]
  subtotal: number
  gstRate: number
  gstAmount: number
  total: number
  paidAmount: number
  status: SaleStatus
}

export interface Receipt extends AuditStamp {
  id: string
  businessId: BusinessId
  branchId: BranchId
  /** Editable transaction date */
  date: string
  saleId: string
  invoiceNo: string
  customerName: string
  amount: number
  mode: PaymentMode
  reference?: string
}

export interface Inflow extends AuditStamp {
  id: string
  businessId: BusinessId
  branchId: BranchId
  /** Editable transaction date */
  date: string
  description: string
  amount: number
  category: string
  mode: PaymentMode
  reference?: string
  bankAccountId?: string
}

export interface Outflow extends AuditStamp {
  id: string
  businessId: BusinessId
  branchId: BranchId
  /** Editable transaction date */
  date: string
  description: string
  amount: number
  category: string
  vendorId?: string
  vendorName?: string
  mode: PaymentMode
  reference?: string
  bankAccountId?: string
}

export interface BankStatement extends AuditStamp {
  id: string
  businessId: BusinessId
  branchId: BranchId
  bankAccountId: string
  date: string
  description: string
  amount: number
  type: 'Credit' | 'Debit'
  matched: boolean
  matchedWith?: string
}

// ---- Salary ----
export interface Employee extends AuditStamp {
  id: string
  businessId: BusinessId
  branchId: BranchId
  name: string
  role: string
  basic: number
  hra: number
  otherAllowances: number
  pf: number
  esi: number
  tds: number
  incentive: number
  netPay: number
}

export interface Payroll extends AuditStamp {
  id: string
  businessId: BusinessId
  branchId: BranchId
  employeeId: string
  employeeName: string
  month: string // YYYY-MM
  basic: number
  hra: number
  otherAllowances: number
  pf: number
  esi: number
  tds: number
  incentive: number
  netPay: number
  status: 'Pending' | 'Paid'
  paidDate?: string
}

// ---- Petty Cash ----
export interface PettyCashEntry extends AuditStamp {
  id: string
  businessId: BusinessId
  branchId: BranchId
  date: string
  description: string
  amount: number
  type: 'TopUp' | 'Expense'
  category: string
  approvalStatus: 'Approved' | 'Pending' | 'Rejected'
}

export interface DateRange {
  from: string
  to: string
  label: string
}

// ---- Auth / Roles ----
export type UserRole = 'admin' | 'viewer'

export interface AppUser {
  id: string
  name: string
  email: string
  role: UserRole
  avatar?: string
}

// ---- Audit Log ----
export interface AuditEntry {
  id: string
  ts: string
  userId: string
  userName: string
  entity: string
  entityId: string
  entityLabel: string
  action: 'create' | 'update' | 'delete'
  diff?: Record<string, { from: unknown; to: unknown }>
  undoSnapshot?: unknown
}

// ---- Admin / Settings ----
export interface BusinessConfig {
  customerLabel: string
  customerLabelPlural: string
  saleLabel: string
  expenseCategories: string[]
  incomeCategories: string[]
  vendorCategories: string[]
  employeeRoles: string[]
  saleLineItemLabel: string
  pettyCashCategories: string[]
  gstDefault: number
  invoicePrefix: string
  paymentTermsDefault: number
  fyStartMonth: number
}

export interface AdminBusiness {
  id: string
  name: string
  shortCode: string
  accent: string
  accentText: string
  logoDataUrl?: string
  industryType: 'gym' | 'clothing' | 'supplements' | 'custom'
  currency: string
  config: BusinessConfig
}

export interface AdminBranch {
  id: string
  businessId: string
  name: string
  city: string
  manager: string
  status: 'Active' | 'Inactive'
  sortOrder: number
}

// ---- Dashboard Widget config ----
export type WidgetId =
  | 'kpi-row'
  | 'sales-chart'
  | 'expense-donut'
  | 'inflow-bar'
  | 'recent-tx'
  | 'alerts'
  | 'funnel'
  | 'gauge-petty'
  | 'gauge-payroll'
  | 'branch-table'
  | 'segment-bar'

export interface WidgetConfig {
  id: WidgetId
  label: string
  visible: boolean
  col?: 1 | 2 | 3
}

// ---- UI State ----
export interface UndoAction {
  id: string
  label: string
  ts: number
  undo: () => void
}

// ---- Demo / Presentation mode ----
export interface GoalTarget {
  businessId: string
  monthlyRevenue: number
  monthlyProfit: number
}
