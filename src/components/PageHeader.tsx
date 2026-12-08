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
    <div className="mb-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 leading-none" style={{ fontFamily: 'var(--font-heading)' }}>
            {title}
          </h1>
          <div className="flex items-center gap-1 mt-1 text-xs text-gray-400">
            {business ? (
              <>
                <span>{business.name}</span>
                {branch && (
                  <>
                    <ChevronRight size={12} />
                    <span>{branch.name}</span>
                  </>
                )}
              </>
            ) : (
              <span>All Businesses — Group View</span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <DateRangeFilter />
          {action}
        </div>
      </div>
    </div>
  )
}
