import { lazy, Suspense } from 'react'
import { useAppStore } from '@/store/appStore'
import TopBar from '@/components/TopBar'

const SingleDash = lazy(() => import('./SingleDashboard'))
const GroupDash  = lazy(() => import('./GroupDashboard'))

function Skeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[...Array(4)].map((_,i) => <div key={i} className="h-28 skeleton rounded-[var(--radius-lg)]" />)}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 h-64 skeleton rounded-[var(--radius-lg)]" />
        <div className="h-64 skeleton rounded-[var(--radius-lg)]" />
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const { selectedBusinessId } = useAppStore()

  return (
    <div>
      <TopBar title="Dashboard" subtitle="Overview of your business performance" />
      <Suspense fallback={<Skeleton />}>
        {selectedBusinessId === 'all' ? <GroupDash /> : <SingleDash />}
      </Suspense>
    </div>
  )
}
