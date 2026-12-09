import { useMemo } from 'react'
import { useAppStore } from '@/store/appStore'
import { inr } from '@/utils/format'
import { inrFormatter } from '@/utils/chartHelpers'
import KpiCard from '@/components/KpiCard'
import PageHeader from '@/components/PageHeader'
import { BUSINESSES } from '@/config/businesses'
import type { BusinessId } from '@/types'
import { TrendingUp, DollarSign, ArrowUpCircle, ArrowDownCircle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

export default function GroupDashboard() {
  const store = useAppStore()
  const { setSelectedBusiness } = store

  const bizStats = useMemo(() => BUSINESSES.map(biz => {
    const inflows  = store.inflows .filter(x => x.businessId === biz.id)
    const outflows = store.outflows.filter(x => x.businessId === biz.id)
    const sales    = store.sales   .filter(x => x.businessId === biz.id)
    const totalInflow  = inflows .reduce((s, x) => s + x.amount, 0)
    const totalOutflow = outflows.reduce((s, x) => s + x.amount, 0)
    const totalSales   = sales   .reduce((s, x) => s + x.total,  0)
    return { biz, totalInflow, totalOutflow, totalSales, netProfit: totalInflow - totalOutflow }
  }), [store])

  const groupInflow  = bizStats.reduce((s, x) => s + x.totalInflow,  0)
  const groupOutflow = bizStats.reduce((s, x) => s + x.totalOutflow, 0)
  const groupSales   = bizStats.reduce((s, x) => s + x.totalSales,   0)
  const groupProfit  = groupInflow - groupOutflow

  const chartData = bizStats.map(bs => ({
    name:     bs.biz.name.split(' ')[0],
    Revenue:  bs.totalInflow,
    Expenses: bs.totalOutflow,
    Profit:   bs.netProfit,
  }))

  return (
    <div>
      <PageHeader title="Group Dashboard" />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <div className="col-span-2">
          <KpiCard label="Group Net Profit" value={inr(groupProfit)} hero icon={<TrendingUp size={16} className="text-white" />} />
        </div>
        <KpiCard label="Group Sales"   value={inr(groupSales)}   icon={<DollarSign      size={15} className="text-blue-500"    />} />
        <KpiCard label="Total Inflow"  value={inr(groupInflow)}  icon={<ArrowUpCircle   size={15} className="text-emerald-500" />} color="#10B981" />
        <KpiCard label="Total Outflow" value={inr(groupOutflow)} icon={<ArrowDownCircle size={15} className="text-red-400"    />} color="#EF4444" />
      </div>

      {/* Comparison chart */}
      <div className="bg-white rounded-2xl p-4 card-shadow mb-5">
        <h3 className="text-sm font-bold text-gray-700 mb-3" style={{ fontFamily: 'var(--font-heading)' }}>Business Comparison</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F0F4FF" />
            <XAxis dataKey="name" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} width={48} />
            <Tooltip formatter={inrFormatter} />
            <Legend />
            <Bar dataKey="Revenue"  fill="#00AEEF" radius={[4,4,0,0]} />
            <Bar dataKey="Expenses" fill="#EF4444" radius={[4,4,0,0]} />
            <Bar dataKey="Profit"   fill="#10B981" radius={[4,4,0,0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Per-business summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {bizStats.map(({ biz, totalInflow, totalOutflow, totalSales, netProfit }) => (
          <button
            key={biz.id}
            onClick={() => setSelectedBusiness(biz.id as BusinessId)}
            className="bg-white rounded-2xl p-5 card-shadow text-left hover:shadow-md transition-all active:scale-95"
            style={{ borderTop: `3px solid ${biz.accent}` }}
          >
            <div className="flex items-center gap-3 mb-3">
              <span className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black flex-shrink-0"
                style={{ background: biz.accent, color: biz.accentText }}>
                {biz.name.slice(0, 2).toUpperCase()}
              </span>
              <div>
                <div className="font-bold text-gray-800 text-sm" style={{ fontFamily: 'var(--font-heading)' }}>{biz.name}</div>
                <div className="text-xs text-gray-400">{biz.branches.length} branches · tap to view</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div><span className="text-gray-400">Sales</span><div className="font-bold tabnum">{inr(totalSales)}</div></div>
              <div><span className="text-gray-400">Net Profit</span>
                <div className={`font-bold tabnum ${netProfit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>{inr(netProfit)}</div>
              </div>
              <div><span className="text-gray-400">Inflow</span><div className="font-bold tabnum">{inr(totalInflow)}</div></div>
              <div><span className="text-gray-400">Outflow</span><div className="font-bold tabnum">{inr(totalOutflow)}</div></div>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
