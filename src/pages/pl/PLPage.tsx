import { inrFormatter, kFormatter } from '@/utils/chartHelpers'
import { useMemo, useState } from 'react'
import { useAppStore } from '@/store/appStore'
import { inr, pctChange, formatPctChange } from '@/utils/format'
import { inRange, resolveDateRange } from '@/utils/dateRange'
import TopBar from '@/components/TopBar'
import { BUSINESSES, getConfig } from '@/config/businesses'
import { exportCsv } from '@/utils/csv'
import { useToast } from '@/components/Toast'
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend
} from 'recharts'
import { Download, FileText, ChevronDown, ChevronRight } from 'lucide-react'
import { format, addMonths } from 'date-fns'
import type { BusinessId } from '@/types'

function getMonth(dateStr: string) {
  try { return dateStr.slice(0, 7) } catch { return '' }
}

interface PLRow {
  label: string
  current: number
  previous: number
  indent?: number
  bold?: boolean
  highlight?: 'profit' | 'gross' | 'revenue'
  expandable?: boolean
  children?: PLRow[]
}

function usePLData(businessId: string, branchId: string) {
  const store = useAppStore()
  const { activeDateRange } = store

  const rangeMs = new Date(activeDateRange.to).getTime() - new Date(activeDateRange.from).getTime()
  const prevTo = new Date(new Date(activeDateRange.from).getTime() - 1).toISOString().slice(0, 10)
  const prevFrom = new Date(new Date(activeDateRange.from).getTime() - rangeMs - 86400000).toISOString().slice(0, 10)
  const prevRange = { from: prevFrom, to: prevTo, label: 'prev' }

  function filterBiz<T extends { businessId: string; branchId: string }>(arr: T[]) {
    return arr.filter(x =>
      (businessId === 'all' || x.businessId === businessId) &&
      (branchId === 'all' || x.branchId === branchId)
    )
  }

  const inflows = filterBiz(store.inflows)
  const outflows = filterBiz(store.outflows)
  const sales = filterBiz(store.sales)
  const payroll = filterBiz(store.payroll)
  const pettyCash = filterBiz(store.pettyCash)

  const curSales = sales.filter(x => inRange(x.date, activeDateRange)).reduce((s, x) => s + x.total, 0)
  const prevSales = sales.filter(x => inRange(x.date, prevRange)).reduce((s, x) => s + x.total, 0)

  const curInflow = inflows.filter(x => inRange(x.date, activeDateRange)).reduce((s, x) => s + x.amount, 0)
  const prevInflow = inflows.filter(x => inRange(x.date, prevRange)).reduce((s, x) => s + x.amount, 0)

  // COGS = vendor payments for stock/logistics
  const curCogs = outflows.filter(x => inRange(x.date, activeDateRange) && ['Logistics', 'Supplements Stock', 'Cold Storage'].includes(x.category)).reduce((s, x) => s + x.amount, 0)
  const prevCogs = outflows.filter(x => inRange(x.date, prevRange) && ['Logistics', 'Supplements Stock', 'Cold Storage'].includes(x.category)).reduce((s, x) => s + x.amount, 0)

  const curGross = curSales - curCogs
  const prevGross = prevSales - prevCogs

  // OpEx categories
  const opexCategories = ['Rent', 'Utilities', 'Marketing', 'Equipment Maintenance', 'Packaging', 'Other']
  function getOpex(range: { from: string; to: string; label: string }) {
    return opexCategories.map(cat => ({
      cat,
      amount: outflows.filter(x => inRange(x.date, range) && x.category === cat).reduce((s, x) => s + x.amount, 0)
    }))
  }
  const curOpexBreakdown = getOpex(activeDateRange)
  const prevOpexBreakdown = getOpex(prevRange)

  const curSalary = payroll.filter(p => p.status === 'Paid' && p.month >= activeDateRange.from.slice(0, 7) && p.month <= activeDateRange.to.slice(0, 7)).reduce((s, p) => s + p.netPay, 0)
  const prevSalary = payroll.filter(p => p.status === 'Paid' && p.month >= prevRange.from.slice(0, 7) && p.month <= prevRange.to.slice(0, 7)).reduce((s, p) => s + p.netPay, 0)

  const curPettyCash = pettyCash.filter(e => e.type === 'Expense' && inRange(e.date, activeDateRange)).reduce((s, e) => s + e.amount, 0)
  const prevPettyCash = pettyCash.filter(e => e.type === 'Expense' && inRange(e.date, prevRange)).reduce((s, e) => s + e.amount, 0)

  const curTotalOpex = curOpexBreakdown.reduce((s, x) => s + x.amount, 0) + curSalary + curPettyCash
  const prevTotalOpex = prevOpexBreakdown.reduce((s, x) => s + x.amount, 0) + prevSalary + prevPettyCash

  const curNet = curGross - curTotalOpex
  const prevNet = prevGross - prevTotalOpex

  return { curSales, prevSales, curCogs, prevCogs, curGross, prevGross, curSalary, prevSalary, curPettyCash, prevPettyCash, curOpexBreakdown, prevOpexBreakdown, curTotalOpex, prevTotalOpex, curNet, prevNet }
}

function PLRow({ row, expanded, onToggle }: { row: PLRow; expanded: boolean; onToggle?: () => void }) {
  const change = pctChange(row.current, row.previous)
  const isNegative = row.current < 0
  return (
    <tr className={`border-b border-gray-50 ${row.bold ? 'bg-[var(--color-page-bg)]/60' : ''}`}>
      <td className="px-4 py-2.5" style={{ paddingLeft: `${(row.indent ?? 0) * 20 + 16}px` }}>
        <span className={`text-sm ${row.bold ? 'font-bold text-[var(--color-text)]' : 'text-[var(--color-text-2)]'}`}>
          {row.expandable && (
            <button onClick={onToggle} className="mr-1 text-[var(--color-muted)] hover:text-[var(--color-text)]">
              {expanded ? <ChevronDown size={13} className="inline" /> : <ChevronRight size={13} className="inline" />}
            </button>
          )}
          {row.label}
        </span>
      </td>
      <td className={`px-4 py-2.5 text-right tabnum text-sm ${row.bold ? 'font-bold' : ''} ${row.highlight === 'profit' ? (isNegative ? 'text-red-600' : 'text-emerald-600') : 'text-[var(--color-text)]'}`}>
        {inr(row.current)}
      </td>
      <td className={`px-4 py-2.5 text-right tabnum text-sm ${row.bold ? 'font-bold' : ''} text-[var(--color-muted)]`}>
        {inr(row.previous)}
      </td>
      <td className={`px-4 py-2.5 text-right tabnum text-xs font-semibold ${change >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>
        {row.previous !== 0 ? formatPctChange(row.current, row.previous) : '—'}
      </td>
    </tr>
  )
}

export default function PLPage() {
  const { selectedBusinessId, selectedBranchId, activeDateRange } = useAppStore()
  const { toast } = useToast()
  const [expandOpex, setExpandOpex] = useState(true)
  const [compareBranches, setCompareBranches] = useState(false)

  const pl = usePLData(selectedBusinessId, selectedBranchId)

  const rows: PLRow[] = [
    { label: 'Revenue', current: pl.curSales, previous: pl.prevSales, bold: true, highlight: 'revenue' },
    { label: 'Cost of Goods Sold', current: pl.curCogs, previous: pl.prevCogs },
    { label: 'Gross Profit', current: pl.curGross, previous: pl.prevGross, bold: true, highlight: 'gross' },
    { label: 'Operating Expenses', current: pl.curTotalOpex, previous: pl.prevTotalOpex, bold: true, expandable: true },
    ...(expandOpex ? [
      { label: 'Salary', current: pl.curSalary, previous: pl.prevSalary, indent: 1 },
      { label: 'Petty Cash Expenses', current: pl.curPettyCash, previous: pl.prevPettyCash, indent: 1 },
      ...pl.curOpexBreakdown.map((x, i) => ({ label: x.cat, current: x.amount, previous: pl.prevOpexBreakdown[i]?.amount ?? 0, indent: 1 })),
    ] : []),
    { label: 'Net Profit', current: pl.curNet, previous: pl.prevNet, bold: true, highlight: 'profit' },
  ]

  // Monthly trend
  const trendData = useMemo(() => {
    const months: string[] = []
    for (let i = 5; i >= 0; i--) months.push(format(addMonths(new Date('2026-12-01'), -i), 'yyyy-MM'))
    return months.map(m => {
      const store = useAppStore.getState()
      const range = { from: m + '-01', to: m + '-31', label: m }
      const infl = store.inflows.filter(x => inRange(x.date, range)).reduce((s, x) => s + x.amount, 0)
      const outfl = store.outflows.filter(x => inRange(x.date, range)).reduce((s, x) => s + x.amount, 0)
      return { month: m.slice(5) + '/' + m.slice(2, 4), Profit: infl - outfl, Revenue: infl, Expenses: outfl }
    })
  }, [activeDateRange])

  // Margin
  const margin = pl.curSales > 0 ? ((pl.curNet / pl.curSales) * 100).toFixed(1) : '0.0'

  const handleExportCsv = () => {
    exportCsv('pl-report.csv', rows.map(r => ({ Label: r.label, Current: r.current, Previous: r.previous, Change: r.previous !== 0 ? formatPctChange(r.current, r.previous) : '—' })))
    toast('CSV exported')
  }

  // Compare branches data
  const bizId = selectedBusinessId === 'all' ? 'tapout' : selectedBusinessId
  const branches = BUSINESSES.find(b => b.id === bizId)?.branches ?? []
  const branchPL = branches.map(br => {
    const p = usePLData(bizId, br.id)
    return { branch: br.name, revenue: p.curSales, gross: p.curGross, net: p.curNet }
  })

  return (
    <div>
      <TopBar title="Profit & Loss" action={
          <div className="flex gap-2">
            <button onClick={handleExportCsv} className="flex items-center gap-2 px-3 py-2 text-sm border border-[var(--color-border)] rounded-xl hover:bg-[var(--color-page-bg)]">
              <Download size={14} /> CSV
            </button>
            <button onClick={() => toast('PDF export — Demo only', 'info')} className="flex items-center gap-2 px-3 py-2 text-sm border border-[var(--color-border)] rounded-xl hover:bg-[var(--color-page-bg)]">
              <FileText size={14} /> PDF
            </button>
          </div>
        }
      />

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="card p-4 "><div className="text-xs text-[var(--color-muted)]">Revenue</div><div className="text-xl font-bold tabnum">{inr(pl.curSales)}</div></div>
        <div className="card p-4 "><div className="text-xs text-[var(--color-muted)]">Gross Profit</div><div className="text-xl font-bold tabnum">{inr(pl.curGross)}</div></div>
        <div className="card p-4 "><div className="text-xs text-[var(--color-muted)]">Net Profit</div><div className={`text-xl font-bold tabnum ${pl.curNet >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{inr(pl.curNet)}</div></div>
        <div className="card p-4 "><div className="text-xs text-[var(--color-muted)]">Net Margin</div><div className={`text-xl font-bold tabnum ${Number(margin) >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{margin}%</div></div>
      </div>

      {/* Trend Chart */}
      <div className="card p-5  mb-6">
        <h3 className="text-sm font-bold text-[var(--color-text)] mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Profit Trend — 6 Months</h3>
        <ResponsiveContainer width="100%" height={200}>
          <LineChart data={trendData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#F0F4FF" />
            <XAxis dataKey="month" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
            <Tooltip formatter={inrFormatter} />
            <Legend />
            <Line type="monotone" dataKey="Revenue" stroke="#00AEEF" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="Expenses" stroke="#EF4444" strokeWidth={2} dot={false} />
            <Line type="monotone" dataKey="Profit" stroke="#10B981" strokeWidth={2.5} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* P&L Table */}
      <div className="card overflow-hidden  mb-6">
        <div className="px-4 py-3 border-b border-[var(--color-border)] flex items-center justify-between">
          <span className="text-sm font-bold text-[var(--color-text)]" style={{ fontFamily: 'var(--font-heading)' }}>
            P&L Statement — {activeDateRange.label}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-[var(--color-page-bg)] border-b">
                <th className="px-4 py-3 text-left font-semibold text-[var(--color-text-2)]">Line Item</th>
                <th className="px-4 py-3 text-right font-semibold text-[var(--color-text-2)]">Current Period</th>
                <th className="px-4 py-3 text-right font-semibold text-[var(--color-text-2)]">Previous Period</th>
                <th className="px-4 py-3 text-right font-semibold text-[var(--color-text-2)]">Change %</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <PLRow
                  key={i}
                  row={row}
                  expanded={expandOpex}
                  onToggle={row.expandable ? () => setExpandOpex(e => !e) : undefined}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Compare Branches */}
      {selectedBusinessId !== 'all' && branches.length > 1 && (
        <div className="card overflow-hidden ">
          <button
            onClick={() => setCompareBranches(c => !c)}
            className="w-full px-4 py-3 border-b border-[var(--color-border)] flex items-center justify-between text-sm font-bold text-[var(--color-text)]"
            style={{ fontFamily: 'var(--font-heading)' }}
          >
            Branch Comparison
            {compareBranches ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
          {compareBranches && (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="bg-[var(--color-page-bg)] border-b">
                    <th className="px-4 py-3 text-left font-semibold text-[var(--color-text-2)]">Branch</th>
                    <th className="px-4 py-3 text-right font-semibold text-[var(--color-text-2)]">Revenue</th>
                    <th className="px-4 py-3 text-right font-semibold text-[var(--color-text-2)]">Gross Profit</th>
                    <th className="px-4 py-3 text-right font-semibold text-[var(--color-text-2)]">Net Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {branchPL.map(b => (
                    <tr key={b.branch} className="border-b border-gray-50 hover:bg-blue-50/20">
                      <td className="px-4 py-2.5 font-medium">{b.branch}</td>
                      <td className="px-4 py-2.5 text-right tabnum">{inr(b.revenue)}</td>
                      <td className="px-4 py-2.5 text-right tabnum">{inr(b.gross)}</td>
                      <td className={`px-4 py-2.5 text-right tabnum font-semibold ${b.net >= 0 ? 'text-emerald-600' : 'text-red-600'}`}>{inr(b.net)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  )
}



