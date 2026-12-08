import type { Business } from '@/types'

export const BUSINESSES: Business[] = [
  {
    id: 'tapout',
    name: 'Tapout Fitness',
    accent: '#00AEEF',
    accentText: 'white',
    branches: [
      { id: 'tapout-andheri', businessId: 'tapout', name: 'Andheri' },
      { id: 'tapout-bandra', businessId: 'tapout', name: 'Bandra' },
      { id: 'tapout-kothrud', businessId: 'tapout', name: 'Kothrud' },
      { id: 'tapout-naupada', businessId: 'tapout', name: 'Naupada' },
      { id: 'tapout-vashi', businessId: 'tapout', name: 'Vashi' },
    ],
  },
  {
    id: 'urbanthread',
    name: 'Urban Thread',
    accent: '#6366F1',
    accentText: 'white',
    branches: [
      { id: 'ut-linking', businessId: 'urbanthread', name: 'Linking Road' },
      { id: 'ut-phoenix', businessId: 'urbanthread', name: 'Phoenix Mall' },
      { id: 'ut-punecamp', businessId: 'urbanthread', name: 'Pune Camp' },
      { id: 'ut-thane', businessId: 'urbanthread', name: 'Thane' },
    ],
  },
  {
    id: 'fuelnutrition',
    name: 'Fuel Nutrition',
    accent: '#0D9488',
    accentText: 'white',
    branches: [
      { id: 'fn-andheri', businessId: 'fuelnutrition', name: 'Andheri' },
      { id: 'fn-powai', businessId: 'fuelnutrition', name: 'Powai' },
      { id: 'fn-vashi', businessId: 'fuelnutrition', name: 'Vashi' },
    ],
  },
]

export const ALL_BUSINESSES_ID = 'all'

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
}

export const BUSINESS_CONFIG: Record<string, BusinessConfig> = {
  tapout: {
    customerLabel: 'Member',
    customerLabelPlural: 'Members',
    saleLabel: 'Membership / Package',
    expenseCategories: ['Equipment Maintenance', 'Utilities', 'Rent', 'Supplements Stock', 'Marketing', 'Staff Welfare', 'Other'],
    incomeCategories: ['Membership Fee', 'PT Sessions', 'Supplements', 'Merchandise', 'Locker Fee'],
    vendorCategories: ['Equipment', 'Supplements', 'Utilities', 'Marketing', 'Housekeeping'],
    employeeRoles: ['Head Trainer', 'Trainer', 'Reception', 'Manager', 'Housekeeping', 'PT Coach'],
    saleLineItemLabel: 'Package / Service',
    pettyCashCategories: ['Cleaning Supplies', 'Tea/Coffee', 'Stationery', 'Minor Repairs', 'Courier', 'Other'],
  },
  urbanthread: {
    customerLabel: 'Customer',
    customerLabelPlural: 'Customers',
    saleLabel: 'Apparel Sale',
    expenseCategories: ['Rent', 'Utilities', 'Marketing', 'Packaging', 'Staff Welfare', 'Logistics', 'Other'],
    incomeCategories: ['Apparel Sales', 'Accessories', 'Online Orders', 'Exchange Value', 'Other'],
    vendorCategories: ['Apparel Supplier', 'Accessories', 'Packaging', 'Logistics', 'Marketing'],
    employeeRoles: ['Store Manager', 'Sales Executive', 'Cashier', 'Visual Merchandiser', 'Stockroom'],
    saleLineItemLabel: 'SKU / Item',
    pettyCashCategories: ['Packaging', 'Stationery', 'Courier', 'Tea/Coffee', 'Display', 'Other'],
  },
  fuelnutrition: {
    customerLabel: 'Customer',
    customerLabelPlural: 'Customers',
    saleLabel: 'Product Sale',
    expenseCategories: ['Rent', 'Utilities', 'Cold Storage', 'Marketing', 'Staff Welfare', 'Logistics', 'Other'],
    incomeCategories: ['Protein Supplements', 'Vitamins', 'Pre-Workout', 'Health Food', 'Accessories'],
    vendorCategories: ['Distributor', 'Cold Chain', 'Packaging', 'Marketing', 'Logistics'],
    employeeRoles: ['Store Manager', 'Sales Executive', 'Nutritionist', 'Cashier', 'Delivery'],
    saleLineItemLabel: 'Product / SKU',
    pettyCashCategories: ['Packaging', 'Stationery', 'Tea/Coffee', 'Courier', 'Cold Storage', 'Other'],
  },
}

export function getBusinessById(id: string) {
  return BUSINESSES.find(b => b.id === id)
}

export function getBranchById(branchId: string) {
  for (const b of BUSINESSES) {
    const br = b.branches.find(br => br.id === branchId)
    if (br) return br
  }
  return null
}

export function getConfig(businessId: string): BusinessConfig {
  return BUSINESS_CONFIG[businessId] ?? BUSINESS_CONFIG.tapout
}
