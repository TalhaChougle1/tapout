import type {
  LedgerAccount, Vendor, Customer, BankAccount,
  Sale, SaleStatus, Receipt, Inflow, Outflow, BankStatement,
  Employee, Payroll, PettyCashEntry
} from '@/types'
import { addDays, format, subMonths, startOfMonth } from 'date-fns'

function uid() {
  return Math.random().toString(36).slice(2, 10)
}

function d(offset: number): string {
  return format(addDays(new Date('2026-12-01'), offset), 'yyyy-MM-dd')
}

function pastDate(monthsAgo: number, dayOfMonth = 1): string {
  return format(addDays(startOfMonth(subMonths(new Date('2026-12-01'), monthsAgo)), dayOfMonth - 1), 'yyyy-MM-dd')
}

// ─── LEDGER ACCOUNTS ────────────────────────────────────────────────────────

export const LEDGER_ACCOUNTS: LedgerAccount[] = [
  // Tapout Andheri
  { id: 'la1', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Cash in Hand', type: 'Asset', balance: 42000 },
  { id: 'la2', businessId: 'tapout', branchId: 'tapout-andheri', name: 'HDFC Current Account', type: 'Asset', balance: 384000 },
  { id: 'la3', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Membership Income', type: 'Income', balance: 0 },
  { id: 'la4', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Rent Expense', type: 'Expense', balance: 0 },
  { id: 'la5', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Salary Payable', type: 'Liability', balance: 112000 },
  { id: 'la6', businessId: 'tapout', branchId: 'tapout-andheri', name: 'GST Payable', type: 'Liability', balance: 28400 },
  { id: 'la7', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Owner Equity', type: 'Equity', balance: 1200000 },
  { id: 'la8', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Equipment Asset', type: 'Asset', balance: 580000 },
  // Tapout Naupada
  { id: 'la9', businessId: 'tapout', branchId: 'tapout-naupada', name: 'Cash in Hand', type: 'Asset', balance: 12000 },
  { id: 'la10', businessId: 'tapout', branchId: 'tapout-naupada', name: 'ICICI Current Account', type: 'Asset', balance: 95000 },
  { id: 'la11', businessId: 'tapout', branchId: 'tapout-naupada', name: 'Membership Income', type: 'Income', balance: 0 },
  { id: 'la12', businessId: 'tapout', branchId: 'tapout-naupada', name: 'Rent Expense', type: 'Expense', balance: 0 },
  { id: 'la13', businessId: 'tapout', branchId: 'tapout-naupada', name: 'Salary Payable', type: 'Liability', balance: 68000 },
  { id: 'la14', businessId: 'tapout', branchId: 'tapout-naupada', name: 'GST Payable', type: 'Liability', balance: 9800 },
  { id: 'la15', businessId: 'tapout', branchId: 'tapout-naupada', name: 'Owner Equity', type: 'Equity', balance: 600000 },
  { id: 'la16', businessId: 'tapout', branchId: 'tapout-naupada', name: 'Equipment Asset', type: 'Asset', balance: 210000 },
  // Urban Thread
  { id: 'la17', businessId: 'urbanthread', branchId: 'ut-linking', name: 'Cash in Hand', type: 'Asset', balance: 55000 },
  { id: 'la18', businessId: 'urbanthread', branchId: 'ut-linking', name: 'Axis Current Account', type: 'Asset', balance: 410000 },
  { id: 'la19', businessId: 'urbanthread', branchId: 'ut-linking', name: 'Apparel Sales Income', type: 'Income', balance: 0 },
  { id: 'la20', businessId: 'urbanthread', branchId: 'ut-linking', name: 'Rent Expense', type: 'Expense', balance: 0 },
  { id: 'la21', businessId: 'urbanthread', branchId: 'ut-linking', name: 'Salary Payable', type: 'Liability', balance: 98000 },
  { id: 'la22', businessId: 'urbanthread', branchId: 'ut-linking', name: 'GST Payable', type: 'Liability', balance: 44000 },
  { id: 'la23', businessId: 'urbanthread', branchId: 'ut-linking', name: 'Stock Asset', type: 'Asset', balance: 980000 },
  { id: 'la24', businessId: 'urbanthread', branchId: 'ut-linking', name: 'Owner Equity', type: 'Equity', balance: 2000000 },
  // Fuel Nutrition
  { id: 'la25', businessId: 'fuelnutrition', branchId: 'fn-andheri', name: 'Cash in Hand', type: 'Asset', balance: 28000 },
  { id: 'la26', businessId: 'fuelnutrition', branchId: 'fn-andheri', name: 'Kotak Current Account', type: 'Asset', balance: 290000 },
  { id: 'la27', businessId: 'fuelnutrition', branchId: 'fn-andheri', name: 'Product Sales Income', type: 'Income', balance: 0 },
  { id: 'la28', businessId: 'fuelnutrition', branchId: 'fn-andheri', name: 'Rent Expense', type: 'Expense', balance: 0 },
  { id: 'la29', businessId: 'fuelnutrition', branchId: 'fn-andheri', name: 'Salary Payable', type: 'Liability', balance: 72000 },
  { id: 'la30', businessId: 'fuelnutrition', branchId: 'fn-andheri', name: 'GST Payable', type: 'Liability', balance: 18200 },
  { id: 'la31', businessId: 'fuelnutrition', branchId: 'fn-andheri', name: 'Stock Asset', type: 'Asset', balance: 540000 },
  { id: 'la32', businessId: 'fuelnutrition', branchId: 'fn-andheri', name: 'Owner Equity', type: 'Equity', balance: 1500000 },
]

// ─── VENDORS ────────────────────────────────────────────────────────────────

export const VENDORS: Vendor[] = [
  // Tapout vendors
  { id: 'v1', businessId: 'tapout', branchId: 'tapout-andheri', name: 'FitZone Equipment Pvt Ltd', gstin: '27AABCF1234A1Z5', pan: 'AABCF1234A', contact: '+91 98201 11111', email: 'sales@fitzone.in', address: 'MIDC, Andheri East, Mumbai', paymentTerms: 30, bankName: 'HDFC Bank', accountNo: '50100123456789', ifsc: 'HDFC0001234', outstandingBalance: 185000, category: 'Equipment' },
  { id: 'v2', businessId: 'tapout', branchId: 'tapout-andheri', name: 'PowerFuel Supplements', gstin: '27AABCP5678B1Z2', pan: 'AABCP5678B', contact: '+91 98201 22222', email: 'orders@powerfuel.in', address: 'Vile Parle, Mumbai', paymentTerms: 15, bankName: 'ICICI Bank', accountNo: '123456789012', ifsc: 'ICIC0001234', outstandingBalance: 42000, category: 'Supplements' },
  { id: 'v3', businessId: 'tapout', branchId: 'tapout-andheri', name: 'CleanCrew Services', gstin: '27AABCC9012C1Z8', pan: 'AABCC9012C', contact: '+91 98201 33333', email: 'info@cleancrew.in', address: 'Goregaon, Mumbai', paymentTerms: 7, bankName: 'SBI', accountNo: '20123456789', ifsc: 'SBIN0001234', outstandingBalance: 8500, category: 'Housekeeping' },
  { id: 'v4', businessId: 'tapout', branchId: 'tapout-andheri', name: 'BrandBoost Marketing', gstin: '27AABCB3456D1Z4', pan: 'AABCB3456D', contact: '+91 98201 44444', email: 'hello@brandboost.in', address: 'Bandra West, Mumbai', paymentTerms: 30, bankName: 'Axis Bank', accountNo: '918010123456789', ifsc: 'UTIB0001234', outstandingBalance: 65000, category: 'Marketing' },
  { id: 'v5', businessId: 'tapout', branchId: 'tapout-bandra', name: 'Ironclad Equipment Co', gstin: '27AABCI7890E1Z1', pan: 'AABCI7890E', contact: '+91 98201 55555', email: 'orders@ironclad.in', address: 'Worli, Mumbai', paymentTerms: 45, bankName: 'HDFC Bank', accountNo: '50100987654321', ifsc: 'HDFC0005678', outstandingBalance: 230000, category: 'Equipment' },
  { id: 'v6', businessId: 'tapout', branchId: 'tapout-kothrud', name: 'PuneGym Supplies', gstin: '27AABCP1122F1Z9', pan: 'AABCP1122F', contact: '+91 98201 66666', email: 'info@punegymsupplies.in', address: 'Kothrud, Pune', paymentTerms: 30, bankName: 'Kotak Bank', accountNo: '7812345678', ifsc: 'KKBK0001234', outstandingBalance: 55000, category: 'Equipment' },
  { id: 'v7', businessId: 'tapout', branchId: 'tapout-vashi', name: 'NaviMumbai Utilities', gstin: '27AABCN3344G1Z6', pan: 'AABCN3344G', contact: '+91 98201 77777', email: 'billing@nmutils.in', address: 'Vashi, Navi Mumbai', paymentTerms: 15, bankName: 'SBI', accountNo: '30123456789', ifsc: 'SBIN0005678', outstandingBalance: 12000, category: 'Utilities' },
  { id: 'v8', businessId: 'tapout', branchId: 'tapout-naupada', name: 'ThaneEquip Traders', gstin: '27AABCT5566H1Z3', pan: 'AABCT5566H', contact: '+91 98201 88888', email: 'sales@thaneequip.in', address: 'Naupada, Thane', paymentTerms: 30, bankName: 'ICICI Bank', accountNo: '234567890123', ifsc: 'ICIC0005678', outstandingBalance: 128000, category: 'Equipment' },
  { id: 'v9', businessId: 'tapout', branchId: 'tapout-andheri', name: 'AquaPure RO Systems', gstin: '27AABCA7788I1Z7', pan: 'AABCA7788I', contact: '+91 98201 99999', email: 'sales@aquapure.in', address: 'Andheri West, Mumbai', paymentTerms: 30, bankName: 'HDFC Bank', accountNo: '50100111111111', ifsc: 'HDFC0009012', outstandingBalance: 15000, category: 'Equipment' },
  { id: 'v10', businessId: 'tapout', branchId: 'tapout-andheri', name: 'PrintPro Branding', gstin: '27AABCP9900J1Z5', pan: 'AABCP9900J', contact: '+91 98201 00001', email: 'info@printpro.in', address: 'Santacruz, Mumbai', paymentTerms: 15, bankName: 'Axis Bank', accountNo: '918010222222222', ifsc: 'UTIB0009012', outstandingBalance: 22000, category: 'Marketing' },
  { id: 'v11', businessId: 'tapout', branchId: 'tapout-bandra', name: 'SoundSystem Pro', gstin: '27AABCS1234K1Z8', pan: 'AABCS1234K', contact: '+91 98201 00002', email: 'sales@soundpro.in', address: 'Bandra, Mumbai', paymentTerms: 30, bankName: 'SBI', accountNo: '40123456789', ifsc: 'SBIN0009012', outstandingBalance: 38000, category: 'Equipment' },
  { id: 'v12', businessId: 'tapout', branchId: 'tapout-vashi', name: 'GreenLeaf Canteen', gstin: '27AABCG5678L1Z2', pan: 'AABCG5678L', contact: '+91 98201 00003', email: 'orders@greenleaf.in', address: 'Vashi, Mumbai', paymentTerms: 7, bankName: 'Kotak Bank', accountNo: '8912345678', ifsc: 'KKBK0005678', outstandingBalance: 6500, category: 'Housekeeping' },
  // Urban Thread vendors
  { id: 'v13', businessId: 'urbanthread', branchId: 'ut-linking', name: 'Mumbai Fabric House', gstin: '27AABCM9012M1Z9', pan: 'AABCM9012M', contact: '+91 99201 11111', email: 'orders@mumbaifabric.in', address: 'Dharavi, Mumbai', paymentTerms: 30, bankName: 'HDFC Bank', accountNo: '50100333333333', ifsc: 'HDFC0003456', outstandingBalance: 345000, category: 'Apparel Supplier' },
  { id: 'v14', businessId: 'urbanthread', branchId: 'ut-linking', name: 'JoinPoint Trims & Labels', gstin: '27AABCJ3456N1Z6', pan: 'AABCJ3456N', contact: '+91 99201 22222', email: 'sales@joinpoint.in', address: 'Bhuleshwar, Mumbai', paymentTerms: 15, bankName: 'ICICI Bank', accountNo: '345678901234', ifsc: 'ICIC0003456', outstandingBalance: 87000, category: 'Accessories' },
  { id: 'v15', businessId: 'urbanthread', branchId: 'ut-phoenix', name: 'PackRight Solutions', gstin: '27AABCP7890O1Z3', pan: 'AABCP7890O', contact: '+91 99201 33333', email: 'info@packright.in', address: 'Andheri, Mumbai', paymentTerms: 15, bankName: 'SBI', accountNo: '50123456789', ifsc: 'SBIN0003456', outstandingBalance: 42000, category: 'Packaging' },
  { id: 'v16', businessId: 'urbanthread', branchId: 'ut-punecamp', name: 'Pune Stitch Works', gstin: '27AABCP1122P1Z0', pan: 'AABCP1122P', contact: '+91 99201 44444', email: 'orders@punestitch.in', address: 'Pune Camp, Pune', paymentTerms: 45, bankName: 'Axis Bank', accountNo: '918010444444444', ifsc: 'UTIB0003456', outstandingBalance: 198000, category: 'Apparel Supplier' },
  { id: 'v17', businessId: 'urbanthread', branchId: 'ut-thane', name: 'ThaneFast Logistics', gstin: '27AABCT3344Q1Z7', pan: 'AABCT3344Q', contact: '+91 99201 55555', email: 'ops@thanefast.in', address: 'Thane West', paymentTerms: 15, bankName: 'Kotak Bank', accountNo: '9012345678', ifsc: 'KKBK0003456', outstandingBalance: 55000, category: 'Logistics' },
  { id: 'v18', businessId: 'urbanthread', branchId: 'ut-linking', name: 'DigitalAds Agency', gstin: '27AABCD5566R1Z4', pan: 'AABCD5566R', contact: '+91 99201 66666', email: 'hello@digitalads.in', address: 'Lower Parel, Mumbai', paymentTerms: 30, bankName: 'HDFC Bank', accountNo: '50100444444444', ifsc: 'HDFC0007890', outstandingBalance: 110000, category: 'Marketing' },
  // Fuel Nutrition vendors
  { id: 'v19', businessId: 'fuelnutrition', branchId: 'fn-andheri', name: 'NutriDist India Pvt Ltd', gstin: '27AABCN7788S1Z1', pan: 'AABCN7788S', contact: '+91 97201 11111', email: 'sales@nutridist.in', address: 'Turbhe, Navi Mumbai', paymentTerms: 30, bankName: 'HDFC Bank', accountNo: '50100555555555', ifsc: 'HDFC0005678', outstandingBalance: 420000, category: 'Distributor' },
  { id: 'v20', businessId: 'fuelnutrition', branchId: 'fn-andheri', name: 'ColdChain Express', gstin: '27AABCC9900T1Z8', pan: 'AABCC9900T', contact: '+91 97201 22222', email: 'ops@coldchain.in', address: 'MIDC Vashi', paymentTerms: 15, bankName: 'SBI', accountNo: '60123456789', ifsc: 'SBIN0007890', outstandingBalance: 68000, category: 'Cold Chain' },
  { id: 'v21', businessId: 'fuelnutrition', branchId: 'fn-powai', name: 'HealthBox Distributors', gstin: '27AABCH1234U1Z5', pan: 'AABCH1234U', contact: '+91 97201 33333', email: 'orders@healthbox.in', address: 'Powai, Mumbai', paymentTerms: 30, bankName: 'ICICI Bank', accountNo: '456789012345', ifsc: 'ICIC0007890', outstandingBalance: 185000, category: 'Distributor' },
  { id: 'v22', businessId: 'fuelnutrition', branchId: 'fn-vashi', name: 'VitaPack Solutions', gstin: '27AABCV5678V1Z2', pan: 'AABCV5678V', contact: '+91 97201 44444', email: 'info@vitapack.in', address: 'Sector 17, Vashi', paymentTerms: 15, bankName: 'Axis Bank', accountNo: '918010555555555', ifsc: 'UTIB0007890', outstandingBalance: 34000, category: 'Packaging' },
  { id: 'v23', businessId: 'fuelnutrition', branchId: 'fn-andheri', name: 'FitReach Marketing', gstin: '27AABCF9012W1Z9', pan: 'AABCF9012W', contact: '+91 97201 55555', email: 'hello@fitreach.in', address: 'Andheri East', paymentTerms: 30, bankName: 'HDFC Bank', accountNo: '50100666666666', ifsc: 'HDFC0001234', outstandingBalance: 72000, category: 'Marketing' },
]

// ─── CUSTOMERS ──────────────────────────────────────────────────────────────

const gymCustomers: Customer[] = [
  { id: 'c1', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Rohit Sharma', contact: '+91 98100 00001', email: 'rohit.s@gmail.com', address: 'Andheri West, Mumbai', joiningDate: pastDate(8), membershipType: 'Annual', status: 'Active', outstandingBalance: 0 },
  { id: 'c2', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Priya Desai', contact: '+91 98100 00002', email: 'priya.d@gmail.com', address: 'Juhu, Mumbai', joiningDate: pastDate(3), membershipType: 'Quarterly', status: 'Active', outstandingBalance: 3600 },
  { id: 'c3', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Amit Kulkarni', contact: '+91 98100 00003', email: 'amit.k@gmail.com', address: 'Versova, Andheri', joiningDate: pastDate(1), membershipType: 'Monthly', status: 'Active', outstandingBalance: 0 },
  { id: 'c4', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Sneha Nair', contact: '+91 98100 00004', email: 'sneha.n@gmail.com', address: 'DN Nagar, Andheri', joiningDate: pastDate(12), membershipType: 'Annual', status: 'Active', outstandingBalance: 0 },
  { id: 'c5', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Vikram Joshi', contact: '+91 98100 00005', email: 'vikram.j@gmail.com', address: 'Lokhandwala, Mumbai', joiningDate: pastDate(2), membershipType: 'Monthly', status: 'Overdue', outstandingBalance: 2400 },
  { id: 'c6', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Deepika Rao', contact: '+91 98100 00006', email: 'deepika.r@gmail.com', address: 'Oshiwara, Andheri', joiningDate: pastDate(5), membershipType: 'Quarterly', status: 'Active', outstandingBalance: 0 },
  { id: 'c7', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Suresh Patel', contact: '+91 98100 00007', email: 'suresh.p@gmail.com', address: 'Powai, Mumbai', joiningDate: pastDate(7), membershipType: 'Annual', status: 'Active', outstandingBalance: 0 },
  { id: 'c8', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Anjali Mehta', contact: '+91 98100 00008', email: 'anjali.m@gmail.com', address: 'Santacruz, Mumbai', joiningDate: pastDate(4), membershipType: 'Monthly', status: 'Active', outstandingBalance: 1200 },
  { id: 'c9', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Karan Malhotra', contact: '+91 98100 00009', email: 'karan.m@gmail.com', address: 'Vile Parle, Mumbai', joiningDate: pastDate(6), membershipType: 'Quarterly', status: 'Active', outstandingBalance: 0 },
  { id: 'c10', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Pooja Singh', contact: '+91 98100 00010', email: 'pooja.s@gmail.com', address: 'Andheri East, Mumbai', joiningDate: pastDate(1), membershipType: 'Monthly', status: 'Active', outstandingBalance: 0 },
  { id: 'c11', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Ravi Verma', contact: '+91 98100 00011', email: 'ravi.v@gmail.com', address: 'Jogeshwari, Mumbai', joiningDate: pastDate(9), membershipType: 'Annual', status: 'Active', outstandingBalance: 0 },
  { id: 'c12', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Meera Iyer', contact: '+91 98100 00012', email: 'meera.i@gmail.com', address: 'Borivali, Mumbai', joiningDate: pastDate(3), membershipType: 'Quarterly', status: 'Inactive', outstandingBalance: 0 },
  { id: 'c13', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Nikhil Gupta', contact: '+91 98100 00013', email: 'nikhil.g@gmail.com', address: 'Kandivali, Mumbai', joiningDate: pastDate(2), membershipType: 'Monthly', status: 'Active', outstandingBalance: 0 },
  { id: 'c14', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Sonal Bhatt', contact: '+91 98100 00014', email: 'sonal.b@gmail.com', address: 'Malad, Mumbai', joiningDate: pastDate(1), membershipType: 'Monthly', status: 'Active', outstandingBalance: 0 },
  { id: 'c15', businessId: 'tapout', branchId: 'tapout-andheri', name: 'Abhishek Reddy', contact: '+91 98100 00015', email: 'abhi.r@gmail.com', address: 'Goregaon, Mumbai', joiningDate: pastDate(5), membershipType: 'Quarterly', status: 'Active', outstandingBalance: 3600 },
  // Naupada
  { id: 'c16', businessId: 'tapout', branchId: 'tapout-naupada', name: 'Sachin Thakkar', contact: '+91 98100 00016', email: 'sachin.t@gmail.com', address: 'Naupada, Thane', joiningDate: pastDate(4), membershipType: 'Monthly', status: 'Active', outstandingBalance: 0 },
  { id: 'c17', businessId: 'tapout', branchId: 'tapout-naupada', name: 'Priti Wagh', contact: '+91 98100 00017', email: 'priti.w@gmail.com', address: 'Naupada, Thane', joiningDate: pastDate(2), membershipType: 'Monthly', status: 'Active', outstandingBalance: 2400 },
  { id: 'c18', businessId: 'tapout', branchId: 'tapout-naupada', name: 'Ajit Deshpande', contact: '+91 98100 00018', email: 'ajit.d@gmail.com', address: 'Thane West', joiningDate: pastDate(6), membershipType: 'Quarterly', status: 'Inactive', outstandingBalance: 0 },
  // Bandra
  { id: 'c19', businessId: 'tapout', branchId: 'tapout-bandra', name: 'Farah Khan', contact: '+91 98100 00019', email: 'farah.k@gmail.com', address: 'Bandra West, Mumbai', joiningDate: pastDate(3), membershipType: 'Annual', status: 'Active', outstandingBalance: 0 },
  { id: 'c20', businessId: 'tapout', branchId: 'tapout-bandra', name: 'Kabir Hussain', contact: '+91 98100 00020', email: 'kabir.h@gmail.com', address: 'Bandra East, Mumbai', joiningDate: pastDate(1), membershipType: 'Monthly', status: 'Active', outstandingBalance: 0 },
  // Urban Thread customers
  { id: 'c21', businessId: 'urbanthread', branchId: 'ut-linking', name: 'Ritu Agarwal', contact: '+91 98200 00001', email: 'ritu.a@gmail.com', address: 'Bandra, Mumbai', joiningDate: pastDate(10), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c22', businessId: 'urbanthread', branchId: 'ut-linking', name: 'Harsh Shah', contact: '+91 98200 00002', email: 'harsh.s@gmail.com', address: 'Juhu, Mumbai', joiningDate: pastDate(5), membershipType: undefined, status: 'Active', outstandingBalance: 8500 },
  { id: 'c23', businessId: 'urbanthread', branchId: 'ut-linking', name: 'Nisha Kapoor', contact: '+91 98200 00003', email: 'nisha.k@gmail.com', address: 'Khar, Mumbai', joiningDate: pastDate(2), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c24', businessId: 'urbanthread', branchId: 'ut-phoenix', name: 'Rahul Tiwari', contact: '+91 98200 00004', email: 'rahul.t@gmail.com', address: 'Powai, Mumbai', joiningDate: pastDate(7), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c25', businessId: 'urbanthread', branchId: 'ut-phoenix', name: 'Simran Khanna', contact: '+91 98200 00005', email: 'simran.k@gmail.com', address: 'Hiranandani, Mumbai', joiningDate: pastDate(3), membershipType: undefined, status: 'Active', outstandingBalance: 15000 },
  { id: 'c26', businessId: 'urbanthread', branchId: 'ut-punecamp', name: 'Gaurav Joshi', contact: '+91 98200 00006', email: 'gaurav.j@gmail.com', address: 'Camp, Pune', joiningDate: pastDate(4), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c27', businessId: 'urbanthread', branchId: 'ut-punecamp', name: 'Pooja Doshi', contact: '+91 98200 00007', email: 'pooja.d@gmail.com', address: 'Koregaon Park, Pune', joiningDate: pastDate(1), membershipType: undefined, status: 'Overdue', outstandingBalance: 22000 },
  { id: 'c28', businessId: 'urbanthread', branchId: 'ut-thane', name: 'Vinay Pawar', contact: '+91 98200 00008', email: 'vinay.p@gmail.com', address: 'Thane West', joiningDate: pastDate(2), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c29', businessId: 'urbanthread', branchId: 'ut-linking', name: 'Aarti Desai', contact: '+91 98200 00009', email: 'aarti.d@gmail.com', address: 'Santa Cruz, Mumbai', joiningDate: pastDate(6), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c30', businessId: 'urbanthread', branchId: 'ut-linking', name: 'Farhan Mirza', contact: '+91 98200 00010', email: 'farhan.m@gmail.com', address: 'Bandra, Mumbai', joiningDate: pastDate(8), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c31', businessId: 'urbanthread', branchId: 'ut-phoenix', name: 'Ritika Sane', contact: '+91 98200 00011', email: 'ritika.s@gmail.com', address: 'Powai, Mumbai', joiningDate: pastDate(3), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c32', businessId: 'urbanthread', branchId: 'ut-punecamp', name: 'Deepak Bhosle', contact: '+91 98200 00012', email: 'deepak.b@gmail.com', address: 'Camp, Pune', joiningDate: pastDate(2), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c33', businessId: 'urbanthread', branchId: 'ut-thane', name: 'Sapna Rane', contact: '+91 98200 00013', email: 'sapna.r@gmail.com', address: 'Thane East', joiningDate: pastDate(1), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c34', businessId: 'urbanthread', branchId: 'ut-linking', name: 'Ajay Verma', contact: '+91 98200 00014', email: 'ajay.v@gmail.com', address: 'Vile Parle, Mumbai', joiningDate: pastDate(4), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c35', businessId: 'urbanthread', branchId: 'ut-phoenix', name: 'Pritha Sen', contact: '+91 98200 00015', email: 'pritha.s@gmail.com', address: 'Powai, Mumbai', joiningDate: pastDate(2), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  // Fuel Nutrition customers
  { id: 'c36', businessId: 'fuelnutrition', branchId: 'fn-andheri', name: 'Tejas Kulkarni', contact: '+91 97100 00001', email: 'tejas.k@gmail.com', address: 'Andheri West, Mumbai', joiningDate: pastDate(6), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c37', businessId: 'fuelnutrition', branchId: 'fn-andheri', name: 'Charu Mehta', contact: '+91 97100 00002', email: 'charu.m@gmail.com', address: 'Juhu, Mumbai', joiningDate: pastDate(3), membershipType: undefined, status: 'Active', outstandingBalance: 4200 },
  { id: 'c38', businessId: 'fuelnutrition', branchId: 'fn-andheri', name: 'Dinesh Raut', contact: '+91 97100 00003', email: 'dinesh.r@gmail.com', address: 'Lokhandwala, Mumbai', joiningDate: pastDate(2), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c39', businessId: 'fuelnutrition', branchId: 'fn-powai', name: 'Yash Thakkar', contact: '+91 97100 00004', email: 'yash.t@gmail.com', address: 'Powai, Mumbai', joiningDate: pastDate(1), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c40', businessId: 'fuelnutrition', branchId: 'fn-powai', name: 'Swati Jain', contact: '+91 97100 00005', email: 'swati.j@gmail.com', address: 'Hiranandani, Mumbai', joiningDate: pastDate(4), membershipType: undefined, status: 'Active', outstandingBalance: 8800 },
  { id: 'c41', businessId: 'fuelnutrition', branchId: 'fn-vashi', name: 'Nilesh Parab', contact: '+91 97100 00006', email: 'nilesh.p@gmail.com', address: 'Vashi, Navi Mumbai', joiningDate: pastDate(2), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c42', businessId: 'fuelnutrition', branchId: 'fn-andheri', name: 'Tanvi Nair', contact: '+91 97100 00007', email: 'tanvi.n@gmail.com', address: 'Andheri East, Mumbai', joiningDate: pastDate(5), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c43', businessId: 'fuelnutrition', branchId: 'fn-andheri', name: 'Arnav Saxena', contact: '+91 97100 00008', email: 'arnav.s@gmail.com', address: 'Versova, Mumbai', joiningDate: pastDate(3), membershipType: undefined, status: 'Overdue', outstandingBalance: 12500 },
  { id: 'c44', businessId: 'fuelnutrition', branchId: 'fn-powai', name: 'Leena Ghosh', contact: '+91 97100 00009', email: 'leena.g@gmail.com', address: 'Powai, Mumbai', joiningDate: pastDate(1), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c45', businessId: 'fuelnutrition', branchId: 'fn-vashi', name: 'Pankaj Subramaniam', contact: '+91 97100 00010', email: 'pankaj.sub@gmail.com', address: 'Sector 10, Vashi', joiningDate: pastDate(2), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c46', businessId: 'fuelnutrition', branchId: 'fn-andheri', name: 'Roshni Ahuja', contact: '+91 97100 00011', email: 'roshni.a@gmail.com', address: 'DN Nagar, Andheri', joiningDate: pastDate(4), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c47', businessId: 'fuelnutrition', branchId: 'fn-powai', name: 'Sunil Deshmukh', contact: '+91 97100 00012', email: 'sunil.d@gmail.com', address: 'Powai, Mumbai', joiningDate: pastDate(2), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c48', businessId: 'fuelnutrition', branchId: 'fn-vashi', name: 'Hina Shaikh', contact: '+91 97100 00013', email: 'hina.s@gmail.com', address: 'Vashi, Navi Mumbai', joiningDate: pastDate(1), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c49', businessId: 'fuelnutrition', branchId: 'fn-andheri', name: 'Lokesh Kumar', contact: '+91 97100 00014', email: 'lokesh.k@gmail.com', address: 'Andheri West', joiningDate: pastDate(3), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
  { id: 'c50', businessId: 'fuelnutrition', branchId: 'fn-powai', name: 'Divya Krishnan', contact: '+91 97100 00015', email: 'divya.k@gmail.com', address: 'Hiranandani, Mumbai', joiningDate: pastDate(2), membershipType: undefined, status: 'Active', outstandingBalance: 0 },
]

export const CUSTOMERS: Customer[] = gymCustomers

// ─── BANK ACCOUNTS ──────────────────────────────────────────────────────────

export const BANK_ACCOUNTS: BankAccount[] = [
  { id: 'ba1', businessId: 'tapout', branchId: 'tapout-andheri', bankName: 'HDFC Bank', accountNo: '50100123456789', ifsc: 'HDFC0001234', balance: 384000, type: 'Current' },
  { id: 'ba2', businessId: 'tapout', branchId: 'tapout-andheri', bankName: 'ICICI Bank', accountNo: '123456789012', ifsc: 'ICIC0001234', balance: 95000, type: 'Savings' },
  { id: 'ba3', businessId: 'tapout', branchId: 'tapout-bandra', bankName: 'SBI', accountNo: '20123456789', ifsc: 'SBIN0001234', balance: 210000, type: 'Current' },
  { id: 'ba4', businessId: 'tapout', branchId: 'tapout-kothrud', bankName: 'Kotak Bank', accountNo: '7812345678', ifsc: 'KKBK0001234', balance: 145000, type: 'Current' },
  { id: 'ba5', businessId: 'tapout', branchId: 'tapout-naupada', bankName: 'ICICI Bank', accountNo: '234567890123', ifsc: 'ICIC0005678', balance: 95000, type: 'Current' },
  { id: 'ba6', businessId: 'tapout', branchId: 'tapout-vashi', bankName: 'SBI', accountNo: '30123456789', ifsc: 'SBIN0005678', balance: 180000, type: 'Current' },
  { id: 'ba7', businessId: 'urbanthread', branchId: 'ut-linking', bankName: 'Axis Bank', accountNo: '918010123456789', ifsc: 'UTIB0001234', balance: 410000, type: 'Current' },
  { id: 'ba8', businessId: 'urbanthread', branchId: 'ut-phoenix', bankName: 'HDFC Bank', accountNo: '50100222222222', ifsc: 'HDFC0003456', balance: 285000, type: 'Current' },
  { id: 'ba9', businessId: 'urbanthread', branchId: 'ut-punecamp', bankName: 'Axis Bank', accountNo: '918010333333333', ifsc: 'UTIB0003456', balance: 155000, type: 'Current' },
  { id: 'ba10', businessId: 'urbanthread', branchId: 'ut-thane', bankName: 'Kotak Bank', accountNo: '9012345678', ifsc: 'KKBK0003456', balance: 198000, type: 'Current' },
  { id: 'ba11', businessId: 'fuelnutrition', branchId: 'fn-andheri', bankName: 'Kotak Bank', accountNo: '7823456789', ifsc: 'KKBK0007890', balance: 290000, type: 'Current' },
  { id: 'ba12', businessId: 'fuelnutrition', branchId: 'fn-powai', bankName: 'HDFC Bank', accountNo: '50100777777777', ifsc: 'HDFC0007890', balance: 175000, type: 'Current' },
  { id: 'ba13', businessId: 'fuelnutrition', branchId: 'fn-vashi', bankName: 'ICICI Bank', accountNo: '567890123456', ifsc: 'ICIC0009012', balance: 112000, type: 'Current' },
]

// ─── SALES ──────────────────────────────────────────────────────────────────

function makeSale(
  id: string, biz: 'tapout'|'urbanthread'|'fuelnutrition', branch: string,
  invoiceNo: string, date: string, customerId: string, customerName: string,
  items: {desc: string; qty: number; rate: number}[],
  gstRate: number, paidAmount: number
): Sale {
  const lineItems = items.map(i => ({ description: i.desc, qty: i.qty, rate: i.rate, amount: i.qty * i.rate }))
  const subtotal = lineItems.reduce((s, l) => s + l.amount, 0)
  const gstAmount = Math.round(subtotal * gstRate / 100)
  const total = subtotal + gstAmount
  const status: SaleStatus = paidAmount >= total ? 'Paid' : paidAmount > 0 ? 'Partial' : 'Unpaid'
  return { id, businessId: biz, branchId: branch, invoiceNo, date, customerId, customerName, lineItems, subtotal, gstRate, gstAmount, total, paidAmount, status }
}

export const SALES: Sale[] = [
  // Tapout Andheri – 30 sales over 6 months
  makeSale('s1','tapout','tapout-andheri','TF-ANH-001',pastDate(5,3),'c1','Rohit Sharma',[{desc:'Annual Membership',qty:1,rate:18000}],18,18000+3240),
  makeSale('s2','tapout','tapout-andheri','TF-ANH-002',pastDate(5,8),'c2','Priya Desai',[{desc:'Quarterly Membership',qty:1,rate:5400}],18,5400),
  makeSale('s3','tapout','tapout-andheri','TF-ANH-003',pastDate(5,12),'c3','Amit Kulkarni',[{desc:'Monthly Membership',qty:1,rate:1800}],18,2124),
  makeSale('s4','tapout','tapout-andheri','TF-ANH-004',pastDate(5,15),'c4','Sneha Nair',[{desc:'Annual Membership',qty:1,rate:18000},{desc:'PT Sessions x10',qty:10,rate:1200}],18,18000),
  makeSale('s5','tapout','tapout-andheri','TF-ANH-005',pastDate(5,20),'c5','Vikram Joshi',[{desc:'Monthly Membership',qty:1,rate:1800}],18,0),
  makeSale('s6','tapout','tapout-andheri','TF-ANH-006',pastDate(4,2),'c6','Deepika Rao',[{desc:'Quarterly Membership',qty:1,rate:5400}],18,6372),
  makeSale('s7','tapout','tapout-andheri','TF-ANH-007',pastDate(4,10),'c7','Suresh Patel',[{desc:'Annual Membership',qty:1,rate:18000}],18,21240),
  makeSale('s8','tapout','tapout-andheri','TF-ANH-008',pastDate(4,15),'c8','Anjali Mehta',[{desc:'Monthly Membership',qty:1,rate:1800},{desc:'Locker Fee',qty:1,rate:500}],18,1800),
  makeSale('s9','tapout','tapout-andheri','TF-ANH-009',pastDate(4,22),'c9','Karan Malhotra',[{desc:'Quarterly Membership',qty:1,rate:5400},{desc:'PT Sessions x5',qty:5,rate:1200}],18,12972),
  makeSale('s10','tapout','tapout-andheri','TF-ANH-010',pastDate(3,5),'c10','Pooja Singh',[{desc:'Monthly Membership',qty:1,rate:1800}],18,2124),
  makeSale('s11','tapout','tapout-andheri','TF-ANH-011',pastDate(3,10),'c11','Ravi Verma',[{desc:'Annual Membership',qty:1,rate:18000}],18,21240),
  makeSale('s12','tapout','tapout-andheri','TF-ANH-012',pastDate(3,18),'c12','Meera Iyer',[{desc:'Quarterly Membership',qty:1,rate:5400}],18,6372),
  makeSale('s13','tapout','tapout-andheri','TF-ANH-013',pastDate(2,3),'c13','Nikhil Gupta',[{desc:'Monthly Membership',qty:1,rate:1800}],18,2124),
  makeSale('s14','tapout','tapout-andheri','TF-ANH-014',pastDate(2,9),'c14','Sonal Bhatt',[{desc:'Monthly Membership',qty:1,rate:1800},{desc:'Protein Shake Pack',qty:2,rate:450}],18,2124),
  makeSale('s15','tapout','tapout-andheri','TF-ANH-015',pastDate(2,14),'c15','Abhishek Reddy',[{desc:'Quarterly Membership',qty:1,rate:5400}],18,2772),
  makeSale('s16','tapout','tapout-andheri','TF-ANH-016',pastDate(1,2),'c1','Rohit Sharma',[{desc:'PT Sessions x10',qty:10,rate:1200}],18,14160),
  makeSale('s17','tapout','tapout-andheri','TF-ANH-017',pastDate(1,7),'c3','Amit Kulkarni',[{desc:'Monthly Membership',qty:1,rate:1800}],18,2124),
  makeSale('s18','tapout','tapout-andheri','TF-ANH-018',pastDate(1,12),'c5','Vikram Joshi',[{desc:'Monthly Membership',qty:1,rate:1800}],18,0),
  makeSale('s19','tapout','tapout-andheri','TF-ANH-019',pastDate(1,18),'c8','Anjali Mehta',[{desc:'Monthly Membership',qty:1,rate:1800}],18,0),
  makeSale('s20','tapout','tapout-andheri','TF-ANH-020',pastDate(0,3),'c10','Pooja Singh',[{desc:'Monthly Membership',qty:1,rate:1800}],18,2124),
  makeSale('s21','tapout','tapout-andheri','TF-ANH-021',pastDate(0,5),'c13','Nikhil Gupta',[{desc:'Monthly Membership',qty:1,rate:1800}],18,2124),
  makeSale('s22','tapout','tapout-andheri','TF-ANH-022',pastDate(0,8),'c14','Sonal Bhatt',[{desc:'Monthly Membership',qty:1,rate:1800}],18,2124),
  makeSale('s23','tapout','tapout-andheri','TF-ANH-023',pastDate(0,10),'c2','Priya Desai',[{desc:'Quarterly Membership',qty:1,rate:5400}],18,6372),
  makeSale('s24','tapout','tapout-andheri','TF-ANH-024',pastDate(0,12),'c6','Deepika Rao',[{desc:'Quarterly Membership',qty:1,rate:5400}],18,6372),
  makeSale('s25','tapout','tapout-andheri','TF-ANH-025',pastDate(0,14),'c7','Suresh Patel',[{desc:'Protein Supplements Pack',qty:3,rate:900}],18,3186),
  // Tapout Naupada
  makeSale('s26','tapout','tapout-naupada','TF-NAU-001',pastDate(2,5),'c16','Sachin Thakkar',[{desc:'Monthly Membership',qty:1,rate:1800}],18,2124),
  makeSale('s27','tapout','tapout-naupada','TF-NAU-002',pastDate(2,10),'c17','Priti Wagh',[{desc:'Monthly Membership',qty:1,rate:1800}],18,0),
  makeSale('s28','tapout','tapout-naupada','TF-NAU-003',pastDate(1,8),'c16','Sachin Thakkar',[{desc:'Monthly Membership',qty:1,rate:1800}],18,2124),
  makeSale('s29','tapout','tapout-naupada','TF-NAU-004',pastDate(0,5),'c16','Sachin Thakkar',[{desc:'Monthly Membership',qty:1,rate:1800}],18,2124),
  makeSale('s30','tapout','tapout-naupada','TF-NAU-005',pastDate(0,10),'c17','Priti Wagh',[{desc:'Monthly Membership',qty:1,rate:1800}],18,0),
  // Tapout Bandra
  makeSale('s31','tapout','tapout-bandra','TF-BDR-001',pastDate(3,5),'c19','Farah Khan',[{desc:'Annual Membership',qty:1,rate:18000}],18,21240),
  makeSale('s32','tapout','tapout-bandra','TF-BDR-002',pastDate(2,8),'c20','Kabir Hussain',[{desc:'Monthly Membership',qty:1,rate:1800}],18,2124),
  makeSale('s33','tapout','tapout-bandra','TF-BDR-003',pastDate(1,5),'c20','Kabir Hussain',[{desc:'Monthly Membership',qty:1,rate:1800}],18,2124),
  makeSale('s34','tapout','tapout-bandra','TF-BDR-004',pastDate(0,8),'c20','Kabir Hussain',[{desc:'Monthly Membership',qty:1,rate:1800}],18,2124),
  // Urban Thread Linking Road (festive peak: months 5-4 ago = Oct-Nov)
  makeSale('s35','urbanthread','ut-linking','UT-LNK-001',pastDate(5,5),'c21','Ritu Agarwal',[{desc:'Kurta Set – Size M',qty:2,rate:2200}],5,4620),
  makeSale('s36','urbanthread','ut-linking','UT-LNK-002',pastDate(5,12),'c22','Harsh Shah',[{desc:'Denim Jacket – Size L',qty:1,rate:3800}],5,0),
  makeSale('s37','urbanthread','ut-linking','UT-LNK-003',pastDate(5,18),'c23','Nisha Kapoor',[{desc:'Festive Lehenga – Size S',qty:1,rate:12000}],5,13200),
  makeSale('s38','urbanthread','ut-linking','UT-LNK-004',pastDate(4,3),'c21','Ritu Agarwal',[{desc:'Embroidered Kurti x3',qty:3,rate:1800}],5,0),
  makeSale('s39','urbanthread','ut-linking','UT-LNK-005',pastDate(4,8),'c29','Aarti Desai',[{desc:'Casual Tshirt Pack – S/M',qty:4,rate:650}],5,2730),
  makeSale('s40','urbanthread','ut-linking','UT-LNK-006',pastDate(4,15),'c30','Farhan Mirza',[{desc:'Chinos – Size 32',qty:2,rate:1800}],5,3780),
  makeSale('s41','urbanthread','ut-linking','UT-LNK-007',pastDate(3,5),'c34','Ajay Verma',[{desc:'Shirt Pack x2',qty:2,rate:1200}],5,2520),
  makeSale('s42','urbanthread','ut-linking','UT-LNK-008',pastDate(2,8),'c22','Harsh Shah',[{desc:'Denim Jacket – Size L',qty:1,rate:3800}],5,3990),
  makeSale('s43','urbanthread','ut-linking','UT-LNK-009',pastDate(1,10),'c23','Nisha Kapoor',[{desc:'Kurti Set x2',qty:2,rate:1600}],5,3360),
  makeSale('s44','urbanthread','ut-linking','UT-LNK-010',pastDate(0,5),'c21','Ritu Agarwal',[{desc:'Formal Blazer – Size M',qty:1,rate:5500}],5,5775),
  // Urban Thread Pune Camp (underperforming)
  makeSale('s45','urbanthread','ut-punecamp','UT-PUN-001',pastDate(4,10),'c26','Gaurav Joshi',[{desc:'Casual Shirt x2',qty:2,rate:850}],5,1785),
  makeSale('s46','urbanthread','ut-punecamp','UT-PUN-002',pastDate(3,5),'c27','Pooja Doshi',[{desc:'Palazzo Set – Size M',qty:1,rate:1800}],5,0),
  makeSale('s47','urbanthread','ut-punecamp','UT-PUN-003',pastDate(2,8),'c32','Deepak Bhosle',[{desc:'Tshirt x3',qty:3,rate:600}],5,1890),
  makeSale('s48','urbanthread','ut-punecamp','UT-PUN-004',pastDate(1,12),'c27','Pooja Doshi',[{desc:'Kurti x2',qty:2,rate:1200}],5,0),
  makeSale('s49','urbanthread','ut-punecamp','UT-PUN-005',pastDate(0,8),'c26','Gaurav Joshi',[{desc:'Jeans – Size 34',qty:1,rate:2200}],5,2310),
  // Fuel Nutrition Andheri
  makeSale('s50','fuelnutrition','fn-andheri','FN-ANH-001',pastDate(5,5),'c36','Tejas Kulkarni',[{desc:'Whey Protein 1kg',qty:2,rate:2800}],18,6608),
  makeSale('s51','fuelnutrition','fn-andheri','FN-ANH-002',pastDate(5,12),'c37','Charu Mehta',[{desc:'Multivitamin Pack x2',qty:2,rate:1200}],18,2832),
  makeSale('s52','fuelnutrition','fn-andheri','FN-ANH-003',pastDate(4,5),'c38','Dinesh Raut',[{desc:'Pre-Workout 300g',qty:1,rate:1800}],18,2124),
  makeSale('s53','fuelnutrition','fn-andheri','FN-ANH-004',pastDate(4,15),'c36','Tejas Kulkarni',[{desc:'Creatine 500g',qty:1,rate:1500},{desc:'BCAA 300g',qty:1,rate:1600}],18,3658),
  makeSale('s54','fuelnutrition','fn-andheri','FN-ANH-005',pastDate(3,8),'c43','Arnav Saxena',[{desc:'Whey Protein 1kg',qty:3,rate:2800}],18,0),
  makeSale('s55','fuelnutrition','fn-andheri','FN-ANH-006',pastDate(3,15),'c46','Roshni Ahuja',[{desc:'Health Snack Pack x5',qty:5,rate:380}],18,2242),
  makeSale('s56','fuelnutrition','fn-andheri','FN-ANH-007',pastDate(2,5),'c38','Dinesh Raut',[{desc:'Pre-Workout 300g',qty:2,rate:1800}],18,4248),
  makeSale('s57','fuelnutrition','fn-andheri','FN-ANH-008',pastDate(1,8),'c36','Tejas Kulkarni',[{desc:'Whey Protein 2kg',qty:1,rate:5200}],18,6136),
  makeSale('s58','fuelnutrition','fn-andheri','FN-ANH-009',pastDate(0,5),'c37','Charu Mehta',[{desc:'Vitamins Pack',qty:2,rate:980}],18,0),
  makeSale('s59','fuelnutrition','fn-andheri','FN-ANH-010',pastDate(0,10),'c42','Tanvi Nair',[{desc:'Protein Bar Box x12',qty:1,rate:1440}],18,1699),
  // Fuel Nutrition Powai
  makeSale('s60','fuelnutrition','fn-powai','FN-POW-001',pastDate(4,8),'c39','Yash Thakkar',[{desc:'Whey Protein 1kg',qty:1,rate:2800}],18,3304),
  makeSale('s61','fuelnutrition','fn-powai','FN-POW-002',pastDate(3,12),'c40','Swati Jain',[{desc:'Creatine + BCAA Combo',qty:1,rate:2800}],18,0),
  makeSale('s62','fuelnutrition','fn-powai','FN-POW-003',pastDate(2,8),'c44','Leena Ghosh',[{desc:'Health Snack Variety x8',qty:8,rate:380}],18,3590),
  makeSale('s63','fuelnutrition','fn-powai','FN-POW-004',pastDate(1,5),'c47','Sunil Deshmukh',[{desc:'Whey Protein 2kg',qty:1,rate:5200}],18,6136),
  makeSale('s64','fuelnutrition','fn-powai','FN-POW-005',pastDate(0,8),'c50','Divya Krishnan',[{desc:'Pre-Workout Stack',qty:1,rate:2200}],18,2596),
]

// ─── RECEIPTS ───────────────────────────────────────────────────────────────

export const RECEIPTS: Receipt[] = [
  { id: 'r1', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(5,4), saleId: 's1', invoiceNo: 'TF-ANH-001', customerName: 'Rohit Sharma', amount: 21240, mode: 'UPI', reference: 'UPI-TF-001' },
  { id: 'r2', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(5,9), saleId: 's2', invoiceNo: 'TF-ANH-002', customerName: 'Priya Desai', amount: 5400, mode: 'Cash' },
  { id: 'r3', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(5,13), saleId: 's3', invoiceNo: 'TF-ANH-003', customerName: 'Amit Kulkarni', amount: 2124, mode: 'UPI' },
  { id: 'r4', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(4,3), saleId: 's6', invoiceNo: 'TF-ANH-006', customerName: 'Deepika Rao', amount: 6372, mode: 'Bank', reference: 'NEFT-004' },
  { id: 'r5', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(4,11), saleId: 's7', invoiceNo: 'TF-ANH-007', customerName: 'Suresh Patel', amount: 21240, mode: 'Cheque', reference: 'CHQ-1245' },
  { id: 'r6', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(3,6), saleId: 's10', invoiceNo: 'TF-ANH-010', customerName: 'Pooja Singh', amount: 2124, mode: 'UPI' },
  { id: 'r7', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(3,11), saleId: 's11', invoiceNo: 'TF-ANH-011', customerName: 'Ravi Verma', amount: 21240, mode: 'Bank', reference: 'NEFT-007' },
  { id: 'r8', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(2,4), saleId: 's13', invoiceNo: 'TF-ANH-013', customerName: 'Nikhil Gupta', amount: 2124, mode: 'Cash' },
  { id: 'r9', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(1,3), saleId: 's16', invoiceNo: 'TF-ANH-016', customerName: 'Rohit Sharma', amount: 14160, mode: 'UPI' },
  { id: 'r10', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(0,4), saleId: 's20', invoiceNo: 'TF-ANH-020', customerName: 'Pooja Singh', amount: 2124, mode: 'Cash' },
  { id: 'r11', businessId: 'urbanthread', branchId: 'ut-linking', date: pastDate(5,6), saleId: 's35', invoiceNo: 'UT-LNK-001', customerName: 'Ritu Agarwal', amount: 4620, mode: 'UPI' },
  { id: 'r12', businessId: 'urbanthread', branchId: 'ut-linking', date: pastDate(5,19), saleId: 's37', invoiceNo: 'UT-LNK-003', customerName: 'Nisha Kapoor', amount: 13200, mode: 'Bank', reference: 'NEFT-012' },
  { id: 'r13', businessId: 'fuelnutrition', branchId: 'fn-andheri', date: pastDate(5,6), saleId: 's50', invoiceNo: 'FN-ANH-001', customerName: 'Tejas Kulkarni', amount: 6608, mode: 'UPI' },
  { id: 'r14', businessId: 'fuelnutrition', branchId: 'fn-andheri', date: pastDate(4,6), saleId: 's53', invoiceNo: 'FN-ANH-004', customerName: 'Tejas Kulkarni', amount: 3658, mode: 'Cash' },
]

// ─── INFLOWS ────────────────────────────────────────────────────────────────

export const INFLOWS: Inflow[] = [
  { id: 'if1', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(5,4), description: 'Membership collections – Oct batch', amount: 48500, category: 'Membership Fee', mode: 'Bank', reference: 'NEFT-IF01', bankAccountId: 'ba1' },
  { id: 'if2', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(5,15), description: 'PT Sessions – Oct', amount: 18000, category: 'PT Sessions', mode: 'Cash' },
  { id: 'if3', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(4,5), description: 'Membership collections – Nov batch', amount: 52000, category: 'Membership Fee', mode: 'Bank', reference: 'NEFT-IF03', bankAccountId: 'ba1' },
  { id: 'if4', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(4,18), description: 'Supplements counter sales', amount: 8400, category: 'Supplements', mode: 'Cash' },
  { id: 'if5', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(3,6), description: 'Membership collections – Dec batch', amount: 55200, category: 'Membership Fee', mode: 'Bank', reference: 'NEFT-IF05', bankAccountId: 'ba1' },
  { id: 'if6', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(2,5), description: 'January new members (spike)', amount: 72000, category: 'Membership Fee', mode: 'UPI', reference: 'UPI-IF06', bankAccountId: 'ba2' },
  { id: 'if7', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(2,15), description: 'PT Sessions – Jan', amount: 24000, category: 'PT Sessions', mode: 'Cash' },
  { id: 'if8', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(1,5), description: 'Membership collections – Feb batch', amount: 56000, category: 'Membership Fee', mode: 'Bank', reference: 'NEFT-IF08', bankAccountId: 'ba1' },
  { id: 'if9', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(0,5), description: 'Membership collections – current month', amount: 42000, category: 'Membership Fee', mode: 'Bank', reference: 'NEFT-IF09', bankAccountId: 'ba1' },
  { id: 'if10', businessId: 'tapout', branchId: 'tapout-naupada', date: pastDate(2,5), description: 'January members – Naupada', amount: 14400, category: 'Membership Fee', mode: 'Cash' },
  { id: 'if11', businessId: 'tapout', branchId: 'tapout-naupada', date: pastDate(1,8), description: 'Feb memberships – Naupada', amount: 10800, category: 'Membership Fee', mode: 'UPI' },
  { id: 'if12', businessId: 'tapout', branchId: 'tapout-bandra', date: pastDate(3,5), description: 'Dec memberships – Bandra', amount: 32000, category: 'Membership Fee', mode: 'Bank', bankAccountId: 'ba3' },
  { id: 'if13', businessId: 'tapout', branchId: 'tapout-bandra', date: pastDate(2,5), description: 'Jan memberships – Bandra', amount: 38000, category: 'Membership Fee', mode: 'Bank', bankAccountId: 'ba3' },
  { id: 'if14', businessId: 'urbanthread', branchId: 'ut-linking', date: pastDate(5,5), description: 'Festive season sales – Oct', amount: 128000, category: 'Apparel Sales', mode: 'Bank', bankAccountId: 'ba7' },
  { id: 'if15', businessId: 'urbanthread', branchId: 'ut-linking', date: pastDate(4,5), description: 'Nov festive peak sales', amount: 165000, category: 'Apparel Sales', mode: 'Bank', bankAccountId: 'ba7' },
  { id: 'if16', businessId: 'urbanthread', branchId: 'ut-linking', date: pastDate(3,5), description: 'Dec steady sales', amount: 92000, category: 'Apparel Sales', mode: 'Bank', bankAccountId: 'ba7' },
  { id: 'if17', businessId: 'urbanthread', branchId: 'ut-linking', date: pastDate(2,5), description: 'Jan post-festive sales', amount: 58000, category: 'Apparel Sales', mode: 'UPI', bankAccountId: 'ba7' },
  { id: 'if18', businessId: 'urbanthread', branchId: 'ut-punecamp', date: pastDate(5,8), description: 'Oct sales – Pune Camp', amount: 42000, category: 'Apparel Sales', mode: 'Cash' },
  { id: 'if19', businessId: 'urbanthread', branchId: 'ut-punecamp', date: pastDate(4,8), description: 'Nov sales – Pune Camp', amount: 38000, category: 'Apparel Sales', mode: 'Cash' },
  { id: 'if20', businessId: 'fuelnutrition', branchId: 'fn-andheri', date: pastDate(5,5), description: 'Protein supplement sales – Oct', amount: 48000, category: 'Protein Supplements', mode: 'Bank', bankAccountId: 'ba11' },
  { id: 'if21', businessId: 'fuelnutrition', branchId: 'fn-andheri', date: pastDate(4,5), description: 'Nov health product sales', amount: 52000, category: 'Health Food', mode: 'Bank', bankAccountId: 'ba11' },
  { id: 'if22', businessId: 'fuelnutrition', branchId: 'fn-andheri', date: pastDate(3,5), description: 'Dec supplement sales', amount: 44000, category: 'Protein Supplements', mode: 'UPI', bankAccountId: 'ba11' },
  { id: 'if23', businessId: 'fuelnutrition', branchId: 'fn-andheri', date: pastDate(2,5), description: 'Jan product sales', amount: 56000, category: 'Protein Supplements', mode: 'Bank', bankAccountId: 'ba11' },
  { id: 'if24', businessId: 'fuelnutrition', branchId: 'fn-powai', date: pastDate(3,8), description: 'Dec sales – Powai', amount: 32000, category: 'Protein Supplements', mode: 'Cash' },
  { id: 'if25', businessId: 'fuelnutrition', branchId: 'fn-powai', date: pastDate(2,8), description: 'Jan sales – Powai', amount: 38000, category: 'Vitamins', mode: 'UPI' },
]

// ─── OUTFLOWS ───────────────────────────────────────────────────────────────

export const OUTFLOWS: Outflow[] = [
  // Tapout Andheri
  { id: 'of1', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(5,1), description: 'Oct Rent – Andheri gym', amount: 85000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba1' },
  { id: 'of2', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(5,5), description: 'FitZone equipment payment', amount: 45000, category: 'Equipment Maintenance', vendorId: 'v1', vendorName: 'FitZone Equipment Pvt Ltd', mode: 'Bank', bankAccountId: 'ba1' },
  { id: 'of3', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(5,15), description: 'Electricity – Oct', amount: 18000, category: 'Utilities', mode: 'Bank', bankAccountId: 'ba1' },
  { id: 'of4', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(5,20), description: 'BrandBoost campaign – Oct', amount: 25000, category: 'Marketing', vendorId: 'v4', vendorName: 'BrandBoost Marketing', mode: 'Bank', bankAccountId: 'ba1' },
  { id: 'of5', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(4,1), description: 'Nov Rent – Andheri gym', amount: 85000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba1' },
  { id: 'of6', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(4,8), description: 'Supplements stock – PowerFuel', amount: 22000, category: 'Supplements Stock', vendorId: 'v2', vendorName: 'PowerFuel Supplements', mode: 'Bank', bankAccountId: 'ba1' },
  { id: 'of7', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(4,15), description: 'Electricity – Nov', amount: 19500, category: 'Utilities', mode: 'Bank', bankAccountId: 'ba1' },
  { id: 'of8', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(3,1), description: 'Dec Rent – Andheri gym', amount: 85000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba1' },
  { id: 'of9', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(3,10), description: 'Year-end equipment servicing', amount: 32000, category: 'Equipment Maintenance', vendorId: 'v1', vendorName: 'FitZone Equipment Pvt Ltd', mode: 'Cheque', reference: 'CHQ-2300' },
  { id: 'of10', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(2,1), description: 'Jan Rent – Andheri gym', amount: 85000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba1' },
  { id: 'of11', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(2,10), description: 'New Year marketing push', amount: 35000, category: 'Marketing', vendorId: 'v4', vendorName: 'BrandBoost Marketing', mode: 'Bank', bankAccountId: 'ba1' },
  { id: 'of12', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(2,15), description: 'Electricity – Jan', amount: 20000, category: 'Utilities', mode: 'Bank', bankAccountId: 'ba1' },
  { id: 'of13', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(1,1), description: 'Feb Rent – Andheri gym', amount: 85000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba1' },
  { id: 'of14', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(0,1), description: 'Current month Rent', amount: 85000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba1' },
  // Tapout Naupada
  { id: 'of15', businessId: 'tapout', branchId: 'tapout-naupada', date: pastDate(5,1), description: 'Oct Rent – Naupada', amount: 32000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba5' },
  { id: 'of16', businessId: 'tapout', branchId: 'tapout-naupada', date: pastDate(4,1), description: 'Nov Rent – Naupada', amount: 32000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba5' },
  { id: 'of17', businessId: 'tapout', branchId: 'tapout-naupada', date: pastDate(3,1), description: 'Dec Rent – Naupada', amount: 32000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba5' },
  { id: 'of18', businessId: 'tapout', branchId: 'tapout-naupada', date: pastDate(2,1), description: 'Jan Rent – Naupada', amount: 32000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba5' },
  // Urban Thread
  { id: 'of19', businessId: 'urbanthread', branchId: 'ut-linking', date: pastDate(5,1), description: 'Oct Rent – Linking Road', amount: 120000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba7' },
  { id: 'of20', businessId: 'urbanthread', branchId: 'ut-linking', date: pastDate(5,5), description: 'Oct stock purchase – Mumbai Fabric', amount: 85000, category: 'Logistics', vendorId: 'v13', vendorName: 'Mumbai Fabric House', mode: 'Bank', bankAccountId: 'ba7' },
  { id: 'of21', businessId: 'urbanthread', branchId: 'ut-linking', date: pastDate(4,1), description: 'Nov Rent – Linking Road', amount: 120000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba7' },
  { id: 'of22', businessId: 'urbanthread', branchId: 'ut-linking', date: pastDate(4,8), description: 'Nov festive stock replenishment', amount: 145000, category: 'Logistics', vendorId: 'v13', vendorName: 'Mumbai Fabric House', mode: 'Bank', bankAccountId: 'ba7' },
  { id: 'of23', businessId: 'urbanthread', branchId: 'ut-linking', date: pastDate(3,1), description: 'Dec Rent', amount: 120000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba7' },
  { id: 'of24', businessId: 'urbanthread', branchId: 'ut-punecamp', date: pastDate(5,1), description: 'Oct Rent – Pune Camp', amount: 55000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba9' },
  { id: 'of25', businessId: 'urbanthread', branchId: 'ut-punecamp', date: pastDate(4,1), description: 'Nov Rent – Pune Camp', amount: 55000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba9' },
  // Fuel Nutrition
  { id: 'of26', businessId: 'fuelnutrition', branchId: 'fn-andheri', date: pastDate(5,1), description: 'Oct Rent – Andheri store', amount: 68000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba11' },
  { id: 'of27', businessId: 'fuelnutrition', branchId: 'fn-andheri', date: pastDate(5,5), description: 'Oct distributor payment – NutriDist', amount: 95000, category: 'Logistics', vendorId: 'v19', vendorName: 'NutriDist India Pvt Ltd', mode: 'Bank', bankAccountId: 'ba11' },
  { id: 'of28', businessId: 'fuelnutrition', branchId: 'fn-andheri', date: pastDate(4,1), description: 'Nov Rent', amount: 68000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba11' },
  { id: 'of29', businessId: 'fuelnutrition', branchId: 'fn-andheri', date: pastDate(4,8), description: 'Nov stock purchase – NutriDist', amount: 112000, category: 'Logistics', vendorId: 'v19', vendorName: 'NutriDist India Pvt Ltd', mode: 'Bank', bankAccountId: 'ba11' },
  { id: 'of30', businessId: 'fuelnutrition', branchId: 'fn-andheri', date: pastDate(3,1), description: 'Dec Rent', amount: 68000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba11' },
  { id: 'of31', businessId: 'fuelnutrition', branchId: 'fn-andheri', date: pastDate(2,1), description: 'Jan Rent', amount: 68000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba11' },
  { id: 'of32', businessId: 'fuelnutrition', branchId: 'fn-powai', date: pastDate(5,1), description: 'Oct Rent – Powai', amount: 72000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba12' },
  { id: 'of33', businessId: 'fuelnutrition', branchId: 'fn-powai', date: pastDate(4,1), description: 'Nov Rent – Powai', amount: 72000, category: 'Rent', mode: 'Bank', bankAccountId: 'ba12' },
]

// ─── BANK STATEMENTS ────────────────────────────────────────────────────────

export const BANK_STATEMENTS: BankStatement[] = [
  { id: 'bs1', businessId: 'tapout', branchId: 'tapout-andheri', bankAccountId: 'ba1', date: pastDate(1,5), description: 'NEFT Credit - Members batch', amount: 56000, type: 'Credit', matched: true, matchedWith: 'if8' },
  { id: 'bs2', businessId: 'tapout', branchId: 'tapout-andheri', bankAccountId: 'ba1', date: pastDate(1,2), description: 'Rent payment Dr.', amount: 85000, type: 'Debit', matched: true, matchedWith: 'of13' },
  { id: 'bs3', businessId: 'tapout', branchId: 'tapout-andheri', bankAccountId: 'ba1', date: pastDate(0,5), description: 'NEFT Credit - Dec members', amount: 42000, type: 'Credit', matched: true, matchedWith: 'if9' },
  { id: 'bs4', businessId: 'tapout', branchId: 'tapout-andheri', bankAccountId: 'ba1', date: pastDate(0,1), description: 'Rent auto-debit', amount: 85000, type: 'Debit', matched: true, matchedWith: 'of14' },
  { id: 'bs5', businessId: 'tapout', branchId: 'tapout-andheri', bankAccountId: 'ba1', date: pastDate(0,8), description: 'UPI collections – misc', amount: 12400, type: 'Credit', matched: false },
  { id: 'bs6', businessId: 'tapout', branchId: 'tapout-andheri', bankAccountId: 'ba1', date: pastDate(0,10), description: 'ATM withdrawal', amount: 10000, type: 'Debit', matched: false },
  { id: 'bs7', businessId: 'urbanthread', branchId: 'ut-linking', bankAccountId: 'ba7', date: pastDate(1,5), description: 'Sales collection credit', amount: 92000, type: 'Credit', matched: false },
  { id: 'bs8', businessId: 'urbanthread', branchId: 'ut-linking', bankAccountId: 'ba7', date: pastDate(1,2), description: 'Rent debit – Linking Rd', amount: 120000, type: 'Debit', matched: false },
  { id: 'bs9', businessId: 'fuelnutrition', branchId: 'fn-andheri', bankAccountId: 'ba11', date: pastDate(1,8), description: 'Product sales – Jan', amount: 56000, type: 'Credit', matched: true, matchedWith: 'if23' },
  { id: 'bs10', businessId: 'fuelnutrition', branchId: 'fn-andheri', bankAccountId: 'ba11', date: pastDate(1,2), description: 'Rent debit', amount: 68000, type: 'Debit', matched: true, matchedWith: 'of31' },
  { id: 'bs11', businessId: 'fuelnutrition', branchId: 'fn-andheri', bankAccountId: 'ba11', date: pastDate(0,5), description: 'Unknown credit', amount: 8500, type: 'Credit', matched: false },
]

// ─── EMPLOYEES ──────────────────────────────────────────────────────────────

function emp(id: string, biz: 'tapout'|'urbanthread'|'fuelnutrition', branch: string, name: string, role: string, basic: number, hra: number, other: number, pf: number, esi: number, tds: number, incentive: number): Employee {
  const netPay = basic + hra + other + incentive - pf - esi - tds
  return { id, businessId: biz, branchId: branch, name, role, basic, hra, otherAllowances: other, pf, esi, tds, incentive, netPay }
}

export const EMPLOYEES: Employee[] = [
  // Tapout Andheri
  emp('e1','tapout','tapout-andheri','Rajan Desai','Manager',45000,9000,5000,5400,3150,2000,8000),
  emp('e2','tapout','tapout-andheri','Vishal Pawar','Head Trainer',38000,7600,3000,4560,2660,1500,12000),
  emp('e3','tapout','tapout-andheri','Naina Joshi','Trainer',28000,5600,2000,3360,1960,0,6000),
  emp('e4','tapout','tapout-andheri','Sachin Kamble','Trainer',26000,5200,2000,3120,1820,0,4000),
  emp('e5','tapout','tapout-andheri','Divya Shetty','Reception',22000,4400,1500,2640,1540,0,0),
  emp('e6','tapout','tapout-andheri','Ramesh More','Housekeeping',18000,3600,1000,2160,1260,0,0),
  emp('e7','tapout','tapout-andheri','Priyanka Nair','PT Coach',32000,6400,2500,3840,2240,500,9000),
  emp('e8','tapout','tapout-andheri','Kunal Shah','Trainer',27000,5400,2000,3240,1890,0,5000),
  // Tapout Bandra
  emp('e9','tapout','tapout-bandra','Smita Rodrigues','Manager',42000,8400,4000,5040,2940,1800,6000),
  emp('e10','tapout','tapout-bandra','Anil Fernandes','Head Trainer',36000,7200,3000,4320,2520,1200,10000),
  emp('e11','tapout','tapout-bandra','Pooja Pillai','Trainer',26000,5200,2000,3120,1820,0,4000),
  emp('e12','tapout','tapout-bandra','Ravi Nair','Reception',20000,4000,1500,2400,1400,0,0),
  emp('e13','tapout','tapout-bandra','Mahesh Gawde','Housekeeping',17000,3400,1000,2040,1190,0,0),
  // Tapout Kothrud
  emp('e14','tapout','tapout-kothrud','Prakash Kulkarni','Manager',38000,7600,3500,4560,2660,1500,5000),
  emp('e15','tapout','tapout-kothrud','Ashok Deshpande','Trainer',25000,5000,2000,3000,1750,0,3500),
  emp('e16','tapout','tapout-kothrud','Sangita Jadhav','Trainer',24000,4800,2000,2880,1680,0,3000),
  emp('e17','tapout','tapout-kothrud','Yogesh Bhosle','Reception',19000,3800,1500,2280,1330,0,0),
  // Tapout Naupada
  emp('e18','tapout','tapout-naupada','Dattatray Patil','Manager',35000,7000,3000,4200,2450,1000,3000),
  emp('e19','tapout','tapout-naupada','Girish Waghmare','Trainer',23000,4600,2000,2760,1610,0,2000),
  emp('e20','tapout','tapout-naupada','Swapna Pawar','Reception',18000,3600,1000,2160,1260,0,0),
  // Tapout Vashi
  emp('e21','tapout','tapout-vashi','Mahendra Chavan','Manager',40000,8000,3500,4800,2800,1500,5000),
  emp('e22','tapout','tapout-vashi','Deepak Jadhav','Trainer',26000,5200,2000,3120,1820,0,4000),
  emp('e23','tapout','tapout-vashi','Rashmi Deshpande','Reception',21000,4200,1500,2520,1470,0,0),
  // Urban Thread Linking Road
  emp('e24','urbanthread','ut-linking','Meera Kapoor','Store Manager',48000,9600,5000,5760,3360,2500,10000),
  emp('e25','urbanthread','ut-linking','Rahul Bhatt','Sales Executive',28000,5600,2000,3360,1960,0,5000),
  emp('e26','urbanthread','ut-linking','Priya Shankar','Sales Executive',26000,5200,2000,3120,1820,0,4000),
  emp('e27','urbanthread','ut-linking','Deepa Nambiar','Visual Merchandiser',32000,6400,2500,3840,2240,500,0),
  emp('e28','urbanthread','ut-linking','Anand Tripathi','Cashier',22000,4400,1500,2640,1540,0,0),
  emp('e29','urbanthread','ut-phoenix','Sunita Rawat','Store Manager',45000,9000,4500,5400,3150,2000,8000),
  emp('e30','urbanthread','ut-phoenix','Nitin Verma','Sales Executive',27000,5400,2000,3240,1890,0,4500),
  emp('e31','urbanthread','ut-phoenix','Kavita Singh','Cashier',21000,4200,1500,2520,1470,0,0),
  emp('e32','urbanthread','ut-punecamp','Vinod Jaiswal','Store Manager',40000,8000,3500,4800,2800,1500,5000),
  emp('e33','urbanthread','ut-punecamp','Leela Pande','Sales Executive',24000,4800,2000,2880,1680,0,3000),
  emp('e34','urbanthread','ut-punecamp','Amit Chaudhary','Cashier',20000,4000,1500,2400,1400,0,0),
  emp('e35','urbanthread','ut-thane','Rekha Pillai','Store Manager',42000,8400,4000,5040,2940,1800,6000),
  emp('e36','urbanthread','ut-thane','Sandesh More','Sales Executive',26000,5200,2000,3120,1820,0,3500),
  emp('e37','urbanthread','ut-thane','Priti Mhatre','Cashier',21000,4200,1500,2520,1470,0,0),
  // Fuel Nutrition
  emp('e38','fuelnutrition','fn-andheri','Rahul Nair','Store Manager',44000,8800,4500,5280,3080,2000,7000),
  emp('e39','fuelnutrition','fn-andheri','Pooja Kulkarni','Nutritionist',36000,7200,3000,4320,2520,1000,0),
  emp('e40','fuelnutrition','fn-andheri','Suresh Jadi','Sales Executive',26000,5200,2000,3120,1820,0,4000),
  emp('e41','fuelnutrition','fn-andheri','Ritesh Parab','Cashier',22000,4400,1500,2640,1540,0,0),
  emp('e42','fuelnutrition','fn-andheri','Nilesh Sawant','Delivery',18000,3600,1000,2160,1260,0,0),
  emp('e43','fuelnutrition','fn-powai','Ashwini Ranade','Store Manager',42000,8400,4000,5040,2940,1800,6000),
  emp('e44','fuelnutrition','fn-powai','Yash Parab','Nutritionist',34000,6800,3000,4080,2380,500,0),
  emp('e45','fuelnutrition','fn-powai','Tejas Raut','Sales Executive',25000,5000,2000,3000,1750,0,3500),
  emp('e46','fuelnutrition','fn-vashi','Sanjay Bhosle','Store Manager',40000,8000,3500,4800,2800,1500,5000),
  emp('e47','fuelnutrition','fn-vashi','Kavya Ghosh','Sales Executive',24000,4800,2000,2880,1680,0,3000),
  emp('e48','fuelnutrition','fn-vashi','Mohit Desai','Cashier',20000,4000,1500,2400,1400,0,0),
]

// ─── PAYROLL ─────────────────────────────────────────────────────────────────

function makePayroll(employee: Employee, month: string, status: 'Paid' | 'Pending', paidDate?: string): Payroll {
  return {
    id: `pr-${employee.id}-${month}`,
    businessId: employee.businessId,
    branchId: employee.branchId,
    employeeId: employee.id,
    employeeName: employee.name,
    month,
    basic: employee.basic,
    hra: employee.hra,
    otherAllowances: employee.otherAllowances,
    pf: employee.pf,
    esi: employee.esi,
    tds: employee.tds,
    incentive: employee.incentive,
    netPay: employee.netPay,
    status,
    paidDate,
  }
}

const months = ['2026-07', '2026-08', '2026-09', '2026-10', '2026-11']
export const PAYROLL: Payroll[] = []

for (const emp of EMPLOYEES) {
  for (const month of months) {
    PAYROLL.push(makePayroll(emp, month, 'Paid', month + '-28'))
  }
  // Current month pending
  PAYROLL.push(makePayroll(emp, '2026-12', 'Pending'))
}

// ─── PETTY CASH ──────────────────────────────────────────────────────────────

export const PETTY_CASH: PettyCashEntry[] = [
  // Tapout Andheri
  { id: 'pc1', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(5,1), description: 'Opening balance top-up – Oct', amount: 15000, type: 'TopUp', category: 'TopUp', approvalStatus: 'Approved' },
  { id: 'pc2', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(5,3), description: 'Cleaning supplies', amount: 1200, type: 'Expense', category: 'Cleaning Supplies', approvalStatus: 'Approved' },
  { id: 'pc3', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(5,8), description: 'Tea/Coffee for staff', amount: 850, type: 'Expense', category: 'Tea/Coffee', approvalStatus: 'Approved' },
  { id: 'pc4', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(5,15), description: 'Minor equipment repair', amount: 2800, type: 'Expense', category: 'Minor Repairs', approvalStatus: 'Approved' },
  { id: 'pc5', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(5,22), description: 'Stationery purchase', amount: 650, type: 'Expense', category: 'Stationery', approvalStatus: 'Approved' },
  { id: 'pc6', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(4,1), description: 'Top-up Nov', amount: 12000, type: 'TopUp', category: 'TopUp', approvalStatus: 'Approved' },
  { id: 'pc7', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(4,5), description: 'Courier charges', amount: 450, type: 'Expense', category: 'Courier', approvalStatus: 'Approved' },
  { id: 'pc8', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(4,10), description: 'Cleaning supplies', amount: 1400, type: 'Expense', category: 'Cleaning Supplies', approvalStatus: 'Approved' },
  { id: 'pc9', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(4,18), description: 'Tea/Coffee', amount: 920, type: 'Expense', category: 'Tea/Coffee', approvalStatus: 'Approved' },
  { id: 'pc10', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(3,1), description: 'Top-up Dec', amount: 10000, type: 'TopUp', category: 'TopUp', approvalStatus: 'Approved' },
  { id: 'pc11', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(3,10), description: 'Decoration for New Year', amount: 3500, type: 'Expense', category: 'Other', approvalStatus: 'Approved' },
  { id: 'pc12', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(2,1), description: 'Top-up Jan', amount: 12000, type: 'TopUp', category: 'TopUp', approvalStatus: 'Approved' },
  { id: 'pc13', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(2,8), description: 'Cleaning supplies – Jan', amount: 1100, type: 'Expense', category: 'Cleaning Supplies', approvalStatus: 'Approved' },
  { id: 'pc14', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(2,15), description: 'Emergency plumbing repair', amount: 4200, type: 'Expense', category: 'Minor Repairs', approvalStatus: 'Approved' },
  { id: 'pc15', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(0,1), description: 'Top-up current month', amount: 8000, type: 'TopUp', category: 'TopUp', approvalStatus: 'Approved' },
  { id: 'pc16', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(0,5), description: 'Tea/Coffee – Dec', amount: 800, type: 'Expense', category: 'Tea/Coffee', approvalStatus: 'Approved' },
  { id: 'pc17', businessId: 'tapout', branchId: 'tapout-andheri', date: pastDate(0,8), description: 'Stationery', amount: 550, type: 'Expense', category: 'Stationery', approvalStatus: 'Pending' },
  // Tapout Naupada (low balance story)
  { id: 'pc18', businessId: 'tapout', branchId: 'tapout-naupada', date: pastDate(3,1), description: 'Opening top-up – Naupada', amount: 8000, type: 'TopUp', category: 'TopUp', approvalStatus: 'Approved' },
  { id: 'pc19', businessId: 'tapout', branchId: 'tapout-naupada', date: pastDate(3,5), description: 'Cleaning supplies', amount: 900, type: 'Expense', category: 'Cleaning Supplies', approvalStatus: 'Approved' },
  { id: 'pc20', businessId: 'tapout', branchId: 'tapout-naupada', date: pastDate(2,8), description: 'Tea/Coffee', amount: 650, type: 'Expense', category: 'Tea/Coffee', approvalStatus: 'Approved' },
  { id: 'pc21', businessId: 'tapout', branchId: 'tapout-naupada', date: pastDate(1,5), description: 'Minor repairs – Naupada', amount: 2200, type: 'Expense', category: 'Minor Repairs', approvalStatus: 'Approved' },
  { id: 'pc22', businessId: 'tapout', branchId: 'tapout-naupada', date: pastDate(0,3), description: 'Stationery – urgency', amount: 450, type: 'Expense', category: 'Stationery', approvalStatus: 'Approved' },
  // Urban Thread
  { id: 'pc23', businessId: 'urbanthread', branchId: 'ut-linking', date: pastDate(5,1), description: 'Oct top-up', amount: 15000, type: 'TopUp', category: 'TopUp', approvalStatus: 'Approved' },
  { id: 'pc24', businessId: 'urbanthread', branchId: 'ut-linking', date: pastDate(5,5), description: 'Display materials', amount: 2800, type: 'Expense', category: 'Display', approvalStatus: 'Approved' },
  { id: 'pc25', businessId: 'urbanthread', branchId: 'ut-linking', date: pastDate(5,15), description: 'Packaging extras – festive', amount: 3500, type: 'Expense', category: 'Packaging', approvalStatus: 'Approved' },
  { id: 'pc26', businessId: 'urbanthread', branchId: 'ut-linking', date: pastDate(4,1), description: 'Nov top-up', amount: 12000, type: 'TopUp', category: 'TopUp', approvalStatus: 'Approved' },
  { id: 'pc27', businessId: 'urbanthread', branchId: 'ut-linking', date: pastDate(4,8), description: 'Courier – returns', amount: 1200, type: 'Expense', category: 'Courier', approvalStatus: 'Approved' },
  { id: 'pc28', businessId: 'urbanthread', branchId: 'ut-linking', date: pastDate(0,1), description: 'Dec top-up', amount: 10000, type: 'TopUp', category: 'TopUp', approvalStatus: 'Approved' },
  { id: 'pc29', businessId: 'urbanthread', branchId: 'ut-linking', date: pastDate(0,5), description: 'Tea/Coffee', amount: 650, type: 'Expense', category: 'Tea/Coffee', approvalStatus: 'Approved' },
  // Fuel Nutrition
  { id: 'pc30', businessId: 'fuelnutrition', branchId: 'fn-andheri', date: pastDate(5,1), description: 'Oct top-up', amount: 10000, type: 'TopUp', category: 'TopUp', approvalStatus: 'Approved' },
  { id: 'pc31', businessId: 'fuelnutrition', branchId: 'fn-andheri', date: pastDate(5,8), description: 'Packaging materials', amount: 1800, type: 'Expense', category: 'Packaging', approvalStatus: 'Approved' },
  { id: 'pc32', businessId: 'fuelnutrition', branchId: 'fn-andheri', date: pastDate(5,15), description: 'Cold storage misc', amount: 2200, type: 'Expense', category: 'Cold Storage', approvalStatus: 'Approved' },
  { id: 'pc33', businessId: 'fuelnutrition', branchId: 'fn-andheri', date: pastDate(4,1), description: 'Nov top-up', amount: 10000, type: 'TopUp', category: 'TopUp', approvalStatus: 'Approved' },
  { id: 'pc34', businessId: 'fuelnutrition', branchId: 'fn-andheri', date: pastDate(4,10), description: 'Stationery', amount: 600, type: 'Expense', category: 'Stationery', approvalStatus: 'Approved' },
  { id: 'pc35', businessId: 'fuelnutrition', branchId: 'fn-andheri', date: pastDate(0,1), description: 'Dec top-up', amount: 8000, type: 'TopUp', category: 'TopUp', approvalStatus: 'Approved' },
  { id: 'pc36', businessId: 'fuelnutrition', branchId: 'fn-andheri', date: pastDate(0,6), description: 'Tea/Coffee', amount: 700, type: 'Expense', category: 'Tea/Coffee', approvalStatus: 'Pending' },
]

export const SEED = {
  ledgerAccounts: LEDGER_ACCOUNTS,
  vendors: VENDORS,
  customers: CUSTOMERS,
  bankAccounts: BANK_ACCOUNTS,
  sales: SALES,
  receipts: RECEIPTS,
  inflows: INFLOWS,
  outflows: OUTFLOWS,
  bankStatements: BANK_STATEMENTS,
  employees: EMPLOYEES,
  payroll: PAYROLL,
  pettyCash: PETTY_CASH,
}

export default SEED
