/**
 * DemoModeEngine — When demoMode is true, creates a realistic sale/inflow/outflow
 * every 8-15 seconds so KPIs tick up live during client demos.
 * Renders nothing — purely a side-effect component.
 */
import { useEffect, useRef } from 'react'
import { useAppStore, uid } from '@/store/appStore'
import { useToast } from './Toast'
import { format } from 'date-fns'
import { BUSINESSES, getConfig } from '@/config/businesses'
import { inr } from '@/utils/format'

const DEMO_AMOUNTS = [1800, 2124, 5400, 6372, 18000, 21240, 3600, 12972]
const DEMO_EXPENSES = [1200, 2500, 4500, 8000, 15000]
const DEMO_DESCS = [
  'Membership renewal', 'PT session pack', 'Annual membership', 'Quarterly plan',
  'Supplement sale', 'Product purchase', 'Apparel sale', 'Protein bundle',
]
const DEMO_EXPENSE_DESCS = ['Equipment maintenance', 'Staff welfare', 'Utilities', 'Marketing', 'Supplies']

function rand<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)] }
function randAmount(arr: number[]) { return rand(arr) + Math.floor(Math.random() * 500) }

export default function DemoModeEngine() {
  const { demoMode, addInflow, addOutflow, selectedBusinessId, selectedBranchId } = useAppStore()
  const { toast } = useToast()
  const intervalRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    if (!demoMode) {
      if (intervalRef.current) clearTimeout(intervalRef.current)
      return
    }

    const schedule = () => {
      const delay = 8000 + Math.random() * 7000  // 8-15 seconds
      intervalRef.current = setTimeout(() => {
        const bizId = selectedBusinessId === 'all'
          ? BUSINESSES[Math.floor(Math.random() * BUSINESSES.length)].id
          : selectedBusinessId
        const biz     = BUSINESSES.find(b => b.id === bizId)!
        const branchId = selectedBranchId === 'all'
          ? biz.branches[Math.floor(Math.random() * biz.branches.length)].id
          : selectedBranchId
        const config  = getConfig(bizId)
        const today   = format(new Date(), 'yyyy-MM-dd')
        const isInflow = Math.random() > 0.3

        if (isInflow) {
          const amount = randAmount(DEMO_AMOUNTS)
          addInflow({
            id: 'demo-' + uid(),
            businessId: bizId as 'tapout'|'urbanthread'|'fuelnutrition',
            branchId, date: today,
            description: rand(DEMO_DESCS),
            amount, category: rand(config.incomeCategories),
            mode: rand(['Cash','UPI','Bank'] as const),
          })
          toast(`Demo: +${inr(amount)} inflow added`, 'success')
        } else {
          const amount = randAmount(DEMO_EXPENSES)
          addOutflow({
            id: 'demo-' + uid(),
            businessId: bizId as 'tapout'|'urbanthread'|'fuelnutrition',
            branchId, date: today,
            description: rand(DEMO_EXPENSE_DESCS),
            amount, category: rand(config.expenseCategories),
            mode: 'Bank',
          })
          toast(`Demo: -${inr(amount)} expense recorded`, 'info')
        }

        schedule()
      }, delay)
    }

    schedule()
    return () => { if (intervalRef.current) clearTimeout(intervalRef.current) }
  }, [demoMode, selectedBusinessId, selectedBranchId])

  return null
}
