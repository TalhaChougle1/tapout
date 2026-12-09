import { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import { getBusinessById, getBranchById } from '@/config/businesses'
import DateRangeFilter from './DateRangeFilter'

interface PageHeaderProps {
  title: string
  action?: ReactNode
}

export default function PageHeader({ title, action }: PageHeaderProps) {
  const { selectedBusinessId, selectedBranchId } = useAppStore()
  const business = selectedBusinessId !== 'all' ? getBusinessById(selectedBusinessId) : null
  const branch = selectedBranchId !== 'all' ? getBranchById(selectedBranchId) : null

  return (
    <div className="mb-5">
      {/* Title row */}
      <div className="flex items-start justify-between gap-3 mb-3 flex-wrap">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 leading-tight" style={{ fontFamily: 'var(--font-heading)' }}>
            {title}
          </h1>
          <div className="flex items-center gap-1 mt-0.5 text-xs text-[var(--color-muted)]">
            {business ? (
              <>
                <span>{business.name}</span>
                {branch && (
                  <>
                    <ChevronRight size={11} />
                    <span>{branch.name}</span>
                  </>
                )}
              </>
            ) : (
              <span>All Businesses — Group View</span>
            )}
          </div>
        </div>
        {action && <div className="flex-shrink-0">{action}</div>}
      </div>

      {/* Date range on its own line — full width on mobile */}
      <div className="overflow-x-auto pb-1">
        <DateRangeFilter />
      </div>
    </div>
  )
}

