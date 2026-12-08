import { inrFormatter, kFormatter } from '@/utils/chartHelpers'
import { useMemo } from 'react'
import { useAppStore, useFilteredData } from '@/store/appStore'
import { inRange } from '@/utils/dateRange'
import { inr, pctChange } from '@/utils/format'
import PageHeader from '@/components/PageHeader'
import KpiCard from '@/components/KpiCard'
import { TrendingUp, TrendingDown, DollarSign, ArrowUpCircle, ArrowDownCircle, Users, Wallet, AlertTriangle } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts'
import { format, parseISO, startOfMonth, addMonths } from 'date-fns'
import { useAppStore as useStore } from '@/store/appStore'
import { BUSINESSES } from '@/config/businesses'
import StatusChip from '@/components/StatusChip'
import { fmtDate } from '@/utils/format'
import GroupDashboard from './GroupDashboard'

function getMonth(dateStr: string) {
  try { return format(startOfMonth(parseISO(dateStr)), 'MMM yy') } catch { return '' }
}

const CHART_COLORS = ['#00AEEF', '#1E6FB8', '#6DB8F0', '#0D9488', '#6366F1', '#F59E0B']

export default function DashboardPage() {
  const { selectedBusinessId, activeDateRange } = useAppStore()

  if (selectedBusinessId === 'all') return <GroupDashboard />

  return <SingleBusinessDashboard />
}

function SingleBusinessDashboard() {
  const { activeDateRange } = useAppStore()
  const data = useFilteredData()

  // Build prev period (same duration, shifted back)
  const rangeMs = new Date(activeDateRange.to).getTime() - new Date(activeDateRange.from).getTime()
  const prevTo = new Date(new Date(activeDateRange.from).getTime() - 1).toISOString().slice(0, 10)
  const prevFrom = new Date(new Date(activeDateRange.from).getTime() - rangeMs - 86400000).toISOString().slice(0, 10)
  const prevRange = { from: prevFrom, to: prevTo, label: 'prev' }

  const totalInflow = data.inflows.filter(x => inRange(x.date, activeDateRange)).reduce((s, x) => s + x.amount, 0)
  const totalOutflow = data.outflows.filter(x => inRange(x.date, activeDateRange)).reduce((s, x) => s + x.amount, 0)
  const totalSales = data.sales.filter(x => inRange(x.date, activeDateRange)).reduce((s, x) => s + x.total, 0)
  const salaryOutflow = data.outflows.filter(x => inRange(x.date, activeDateRange) && x.category === 'Salary').reduce((s, x) => s + x.amount, 0)
  const pendingPayroll = data.payroll.filter(x => x.status === 'Pending').reduce((s, x) => s + x.netPay, 0)
  const pettyCashBalance = data.pettyCash.reduce((s, x) => x.type === 'TopUp' ? s + x.amount : s - x.amount, 0)
  const pendingReceipts = data.sales.filter(x => x.status !== 'Paid' && inRange(x.date, activeDateRange)).reduce((s, x) => s + (x.total - x.paidAmount), 0)
  const netProfit = totalInflow - totalOutflow

  const prevInflow = data.inflows.filter(x => inRange(x.date, prevRange)).reduce((s, x) => s + x.amount, 0)
  const prevOutflow = data.outflows.filter(x => inRange(x.date, prevRange)).reduce((s, x) => s + x.amount, 0)
  const prevProfit = prevInflow - prevOutflow
  const profitChange = pctChange(netProfit, prevProfit)

  // Monthly chart data (last 6 months)
  const monthlyData = useMemo(() => {
    const months: string[] = []
    for (let i = 5; i >= 0; i--) {
      months.push(format(addMonths(new Date('2026-12-01'), -i), 'MMM yy'))
    }
    return months.map(m => {
      const infl = data.inflows.filter(x => getMonth(x.date) === m).reduce((s, x) => s + x.amount, 0)
      const outfl = data.outflows.filter(x => getMonth(x.date) === m).reduce((s, x) => s + x.amount, 0)
      const sales = data.sales.filter(x => getMonth(x.date) === m).reduce((s, x) => s + x.total, 0)
      return { month: m, Sales: sales, Inflow: infl, Outflow: outfl }
    })
  }, [data])

  // Expense breakdown donut
  const expenseData = useMemo(() => {
    const cats: Record<string, number> = {}
    data.outflows.filter(x => inRange(x.date, activeDateRange)).forEach(x => {
      cats[x.category] = (cats[x.category] ?? 0) + x.amount
    })
    return Object.entries(cats).map(([name, value]) => ({ name, value }))
  }, [data, activeDateRange])

  // Recent transactions (last 8)
  const recentTx = useMemo(() => {
    const all = [
      ...data.inflows.map(x => ({ ...x, _type: 'Inflow', _sign: 1 })),
      ...data.outflows.map(x => ({ ...x, _type: 'Outflow', _sign: -1 })),
    ]
    return all.sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8)
  }, [data])

  // Alerts
  const lowPettyCash = pettyCashBalance < 5000
  const unreconciled = data.bankStatements.filter(x => !x.matched).length
  const overdueCustomers = data.customers.filter(x => x.status === 'Overdue').length

  return (
    <div>
      <PageHeader title="Dashboard" />

      {/* KPI Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-6">
        <div className="col-span-2 md:col-span-2">
          <KpiCard label="Net Profit" value={inr(netProfit)} hero change={profitChange}
            sub="vs previous period" icon={netProfit >= 0 ? <TrendingUp size={18} className="text-white" /> : <TrendingDown size={18} className="text-white" />} />
        </div>
        <KpiCard label="Total Sales" value={inr(totalSales)} icon={<DollarSign size={16} className="text-blue-500" />} />
        <KpiCard label="Total Inflow" value={inr(totalInflow)} icon={<ArrowUpCircle size={16} className="text-emerald-500" />} color="#10B981" />
        <KpiCard label="Total Outflow" value={inr(totalOutflow)} icon={<ArrowDownCircle size={16} className="text-red-400" />} color="#EF4444" />
        <KpiCard label="Salary Payable" value={inr(pendingPayroll)} icon={<Users size={16} className="text-indigo-500" />} color="#6366F1" />
        <KpiCard label="Petty Cash" value={inr(pettyCashBalance)} icon={<Wallet size={16} className="text-teal-500" />} color="#0D9488" />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        {/* Sales vs Expenses area */}
        <div className="lg:col-span-2 bg-white rounded-2xl p-5 card-shadow">
          <h3 className="text-sm font-bold text-gray-700 mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Sales vs Expenses — Monthly</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="gSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00AEEF" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#00AEEF" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="gOutflow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#EF4444" stopOpacity={0.2} />
                  <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F4FF" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={inrFormatter} />
              <Area type="monotone" dataKey="Sales" stroke="#00AEEF" fill="url(#gSales)" strokeWidth={2} />
              <Area type="monotone" dataKey="Outflow" stroke="#EF4444" fill="url(#gOutflow)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Expense Donut */}
        <div className="bg-white rounded-2xl p-5 card-shadow">
          <h3 className="text-sm font-bold text-gray-700 mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Expense Breakdown</h3>
          {expenseData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={expenseData} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {expenseData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={inrFormatter} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : <div className="flex items-center justify-center h-48 text-gray-400 text-sm">No expense data in range</div>}
        </div>
      </div>

      {/* Inflow/Outflow Bar + Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-2xl p-5 card-shadow">
          <h3 className="text-sm font-bold text-gray-700 mb-4" style={{ fontFamily: 'var(--font-heading)' }}>Inflow vs Outflow</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F4FF" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v/1000).toFixed(0)}k`} />
              <Tooltip formatter={inrFormatter} />
              <Bar dataKey="Inflow" fill="#00AEEF" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Outflow" fill="#EF4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-2xl p-5 card-shadow">
          <h3 className="text-sm font-bold text-gray-700 mb-3" style={{ fontFamily: 'var(--font-heading)' }}>Recent Transactions</h3>
          <div className="space-y-2">
            {recentTx.map((tx, i) => (
              <div key={i} className="flex items-center justify-between py-1.5 border-b border-gray-50 last:border-0">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-gray-700 truncate">{tx.description}</div>
                  <div className="text-xs text-gray-400">{fmtDate(tx.date)} · {tx.category}</div>
                </div>
                <div className={`text-sm font-semibold tabnum ml-3 flex-shrink-0 ${(tx as { _sign: number })._sign > 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                  {(tx as { _sign: number })._sign > 0 ? '+' : '-'}{inr(tx.amount)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Alerts */}
      {(lowPettyCash || unreconciled > 0 || overdueCustomers > 0 || pendingReceipts > 0) && (
        <div className="bg-white rounded-2xl p-5 card-shadow">
          <h3 className="text-sm font-bold text-gray-700 mb-3 flex items-center gap-2" style={{ fontFamily: 'var(--font-heading)' }}>
            <AlertTriangle size={16} className="text-amber-500" /> Alerts
          </h3>
          <div className="space-y-2">
            {lowPettyCash && <div className="flex items-center gap-2 text-sm text-amber-700 bg-amber-50 px-3 py-2 rounded-lg"><AlertTriangle size={14} /> Petty cash balance is below ₹5,000</div>}
            {unreconciled > 0 && <div className="flex items-center gap-2 text-sm text-blue-700 bg-blue-50 px-3 py-2 rounded-lg"><AlertTriangle size={14} /> {unreconciled} unreconciled bank statement entries</div>}
            {overdueCustomers > 0 && <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 px-3 py-2 rounded-lg"><AlertTriangle size={14} /> {overdueCustomers} overdue customer{overdueCustomers > 1 ? 's' : ''}</div>}
            {pendingReceipts > 0 && <div className="flex items-center gap-2 text-sm text-orange-700 bg-orange-50 px-3 py-2 rounded-lg"><AlertTriangle size={14} /> {inr(pendingReceipts)} in pending receipts</div>}
          </div>
        </div>
      )}
    </div>
  )
}

