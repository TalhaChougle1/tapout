export type BusinessId = 'tapout' | 'urbanthread' | 'fuelnutrition'
export type BranchId = string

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
export interface LedgerAccount {
  id: string
  businessId: BusinessId
  branchId: BranchId
  name: string
  type: 'Asset' | 'Liability' | 'Income' | 'Expense' | 'Equity'
  balance: number
  description?: string
}

export interface Vendor {
  id: string
  businessId: BusinessId
  branchId: BranchId
  name: string
  gstin: string
  pan: string
  contact: string
  email: string
  address: string
  paymentTerms: number // days
  bankName: string
  accountNo: string
  ifsc: string
  outstandingBalance: number
  category: string
}

export interface Customer {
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

export interface BankAccount {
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

export interface Sale {
  id: string
  businessId: BusinessId
  branchId: BranchId
  invoiceNo: string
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

export interface Receipt {
  id: string
  businessId: BusinessId
  branchId: BranchId
  date: string
  saleId: string
  invoiceNo: string
  customerName: string
  amount: number
  mode: PaymentMode
  reference?: string
}

export interface Inflow {
  id: string
  businessId: BusinessId
  branchId: BranchId
  date: string
  description: string
  amount: number
  category: string
  mode: PaymentMode
  reference?: string
  bankAccountId?: string
}

export interface Outflow {
  id: string
  businessId: BusinessId
  branchId: BranchId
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

export interface BankStatement {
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
export interface Employee {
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

export interface Payroll {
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
export interface PettyCashEntry {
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
