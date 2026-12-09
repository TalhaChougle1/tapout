import { useMemo, useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAppStore, useFilteredData } from '@/store/appStore'
import { inRange } from '@/utils/dateRange'
import { inr, pctChange, greeting, fmtDate, fmtRelative } from '@/utils/format'
import { inrFormatter } from '@/utils/chartHelpers'
import KpiCard from '@/components/ui/KpiCard'
import GaugeCard from '@/components/ui/GaugeCard'
import SegmentedBar from '@/components/ui/SegmentedBar'
import FunnelBars from '@/components/ui/FunnelBars'
import Card from '@/components/ui/Card'
import StatusChip from '@/components/StatusChip'
import { COLORS } from '@/styles/tokens'
import {
  TrendingUp, TrendingDown, DollarSign, ArrowUpCircle, ArrowDownCircle,
  Users, Wallet, AlertTriangle, Zap, Trophy, Flame,
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
  ReferenceLine,
} from 'recharts'
import { format, addMonths, parseISO, startOfMonth, subDays } from 'date-fns'
import { BUSINESSES } from '@/config/businesses'

// Use NOW (not a hardcoded anchor) for all date computations
const NOW = new Date()

function getMonthLabel(d: string) {
  try { return format(startOfMonth(parseISO(d)), 'MMM yy') } catch { return '' }
}

function relativeMonths(count = 6): string[] {
  const months: string[] = []
  for (let i = count - 1; i >= 0; i--)
    months.push(format(addMonths(NOW, -i), 'MMM yy'))
  return months
}

type Period = 'Day' | 'Week' | 'Month'
const DONUT_COLORS = [COLORS.brand, COLORS.brandDark, COLORS.indigo, COLORS.teal, COLORS.warning, COLORS.brandLight]

// ── Live clock component ────────────────────────────────────────────────────
function LiveClock() {
  const [time, setTime] = useState(() => {
    // IST offset: UTC+5:30
    const now = new Date()
    const ist = new Date(now.getTime() + 5.5 * 3600 * 1000)
    return ist.toISOString().replace('T', ' ').slice(0, 19) + ' IST'
  })
  useEffect(() => {
    const id = setInterval(() => {
      const now = new Date()
      const ist = new Date(now.getTime() + 5.5 * 3600 * 1000)
      setTime(format(ist, 'dd MMM yyyy, hh:mm:ss aa') + ' IST')
    }, 1000)
    return () => clearInterval(id)
  }, [])
  return <span className="tabnum text-xs text-[var(--color-muted)] font-medium">{time}</span>
}

// ── Heatmap ─────────────────────────────────────────────────────────────────
function RevenueHeatmap({ data }: { data: { date: string; amount: number }[] }) {
  const max = Math.max(...data.map(d => d.amount), 1)
  const opacity = (v: number) => Math.max(0.08, v / max)
  // Show last 70 days (10 weeks × 7)
  const days = Array.from({ length: 70 }, (_, i) => {
    const d = subDays(NOW, 69 - i)
    const ds = format(d, 'yyyy-MM-dd')
    const entry = data.find(x => x.date === ds)
    return { ds, label: format(d, 'dd MMM'), amount: entry?.amount ?? 0 }
  })
  const weeks: typeof days[] = []
  for (let i = 0; i < 70; i += 7) weeks.push(days.slice(i, i + 7))

  return (
    <div>
      <div className="text-xs text-[var(--color-muted)] uppercase tracking-wide mb-2">Daily Revenue (last 10 weeks)</div>
      <div className="flex gap-1">
        {weeks.map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map((day) => (
              <div key={day.ds}
                className="w-3.5 h-3.5 rounded-sm cursor-pointer transition-transform hover:scale-125"
                style={{ background: `rgba(0,174,239,${opacity(day.amount)})` }}
                title={`${day.label}: ${inr(day.amount)}`}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-2">
        <span className="text-[10px] text-[var(--color-muted)]">Less</span>
        {[0.08, 0.3, 0.55, 0.8, 1].map((o, i) => (
          <div key={i} className="w-3 h-3 rounded-sm" style={{ background: `rgba(0,174,239,${o})` }} />
        ))}
        <span className="text-[10px] text-[var(--color-muted)]">More</span>
      </div>
    </div>
  )
}

// ── Branch leaderboard ───────────────────────────────────────────────────────
function BranchLeaderboard({ businessId }: { businessId: string }) {
  const store = useAppStore()
  const { activeDateRange } = store
  const biz = BUSINESSES.find(b => b.id === businessId)
  if (!biz) return null

  const branchStats = biz.branches.map(br => {
    const infl = store.inflows.filter(x => x.branchId === br.id && inRange(x.date, activeDateRange)).reduce((s, x) => s + x.amount, 0)
    const outfl= store.outflows.filter(x => x.branchId === br.id && inRange(x.date, activeDateRange)).reduce((s, x) => s + x.amount, 0)
    return { name: br.name, revenue: infl, profit: infl - outfl }
  }).sort((a, b) => b.revenue - a.revenue)

  const maxRev = Math.max(...branchStats.map(b => b.revenue), 1)
  const medals = ['🥇', '🥈', '🥉']

  return (
    <div className="space-y-3">
      {branchStats.map((branch, i) => (
        <motion.div
          key={branch.name}
          layout
          initial={{ opacity: 0, x: -12 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.05 }}
          className="flex items-center gap-3"
        >
          <span className="text-base w-6 flex-shrink-0">{medals[i] ?? `#${i + 1}`}</span>
          <div className="flex-1 min-w-0">
            <div className="flex justify-between text-xs mb-1">
              <span className="font-medium text-[var(--color-text)]">{branch.name}</span>
              <span className="tabnum text-[var(--color-brand)] font-semibold">{inr(branch.revenue)}</span>
            </div>
            <div className="h-1.5 bg-[var(--color-border)] rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full"
                style={{ background: `linear-gradient(90deg,${COLORS.brand},${COLORS.brandLight})` }}
                initial={{ width: 0 }}
                animate={{ width: `${(branch.revenue / maxRev) * 100}%` }}
                transition={{ duration: 0.6, delay: i * 0.08 }}
              />
            </div>
          </div>
          <span className={`text-xs tabnum font-semibold w-20 text-right flex-shrink-0 ${branch.profit >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
            {inr(branch.profit)}
          </span>
        </motion.div>
      ))}
    </div>
  )
}

// ── Smart insights ───────────────────────────────────────────────────────────
function SmartInsights({ data }: { data: ReturnType<typeof useFilteredData> }) {
  const { activeDateRange } = data
  const insights: { icon: React.ReactNode; text: string; color: string }[] = []

  const totalInflow  = data.inflows .filter(x => inRange(x.date, activeDateRange)).reduce((s,x)=>s+x.amount,0)
  const totalOutflow = data.outflows.filter(x => inRange(x.date, activeDateRange)).reduce((s,x)=>s+x.amount,0)
  const cashFlow = totalInflow - totalOutflow
  const overdueCount = data.customers.filter(x => x.status === 'Overdue').length
  const unreconciled = data.bankStatements.filter(x => !x.matched).length
  const pettyCash = data.pettyCash.reduce((s,x)=>x.type==='TopUp'?s+x.amount:s-x.amount,0)

  if (cashFlow > 0) insights.push({ icon: <TrendingUp size={13}/>, text: `Net cash flow is ${inr(cashFlow)} — positive this period`, color: 'text-emerald-600' })
  if (overdueCount > 0) insights.push({ icon: <AlertTriangle size={13}/>, text: `${overdueCount} customer${overdueCount>1?'s':''} with overdue payments need follow-up`, color: 'text-amber-600' })
  if (unreconciled > 0) insights.push({ icon: <Zap size={13}/>, text: `${unreconciled} bank entries unreconciled — review before month end`, color: 'text-blue-600' })
  if (pettyCash < 5000) insights.push({ icon: <Flame size={13}/>, text: `Petty cash low (${inr(pettyCash)}) — top up soon`, color: 'text-red-600' })

  if (insights.length === 0) return null

  return (
    <Card>
      <div className="text-xs text-[var(--color-muted)] uppercase tracking-wide mb-3 flex items-center gap-2">
        <Trophy size={12} className="text-amber-500"/> Smart Insights
      </div>
      <div className="space-y-2">
        {insights.map((ins, i) => (
          <div key={i} className={`flex items-start gap-2 text-sm ${ins.color}`}>
            <span className="flex-shrink-0 mt-0.5">{ins.icon}</span>
            {ins.text}
          </div>
        ))}
      </div>
    </Card>
  )
}

// ── Main Dashboard ───────────────────────────────────────────────────────────
export default function SingleDashboard() {
  const { activeDateRange, widgetConfig, currentUser, selectedBusinessId, demoMode, setPresentationMode, presentationMode } = useAppStore()
  const data = useFilteredData()
  const [period, setPeriod] = useState<Period>('Month')

  const rangeMs   = new Date(activeDateRange.to).getTime() - new Date(activeDateRange.from).getTime()
  const prevTo    = new Date(new Date(activeDateRange.from).getTime() - 1).toISOString().slice(0,10)
  const prevFrom  = new Date(new Date(activeDateRange.from).getTime() - rangeMs - 86400000).toISOString().slice(0,10)
  const prevRange = { from: prevFrom, to: prevTo, label: 'prev' }

  const totalInflow      = data.inflows .filter(x=>inRange(x.date,activeDateRange)).reduce((s,x)=>s+x.amount,0)
  const totalOutflow     = data.outflows.filter(x=>inRange(x.date,activeDateRange)).reduce((s,x)=>s+x.amount,0)
  const totalSales       = data.sales   .filter(x=>inRange(x.date,activeDateRange)).reduce((s,x)=>s+x.total, 0)
  const pendingPayroll   = data.payroll .filter(x=>x.status==='Pending').reduce((s,x)=>s+x.netPay,0)
  const monthlyPayroll   = data.payroll .reduce((s,x)=>s+x.netPay,0)
  const pettyCashBalance = data.pettyCash.reduce((s,x)=>x.type==='TopUp'?s+x.amount:s-x.amount,0)
  const pettyCashTotal   = data.pettyCash.filter(x=>x.type==='TopUp').reduce((s,x)=>s+x.amount,0)
  const pendingReceipts  = data.sales.filter(x=>x.status!=='Paid'&&inRange(x.date,activeDateRange)).reduce((s,x)=>s+(x.total-x.paidAmount),0)
  const netProfit = totalInflow - totalOutflow

  const prevInflow  = data.inflows .filter(x=>inRange(x.date,prevRange)).reduce((s,x)=>s+x.amount,0)
  const prevOutflow = data.outflows.filter(x=>inRange(x.date,prevRange)).reduce((s,x)=>s+x.amount,0)
  const prevProfit  = prevInflow - prevOutflow
  const profitDelta = pctChange(netProfit, prevProfit)
  const salesDelta  = pctChange(totalSales, data.sales.filter(x=>inRange(x.date,prevRange)).reduce((s,x)=>s+x.total,0))

  // 6-month chart data — RELATIVE TO NOW
  const months6 = relativeMonths(6)
  const monthlyArr = useMemo(() => months6.map(m => ({
    month: m,
    Sales:   data.sales   .filter(x=>getMonthLabel(x.date)===m).reduce((s,x)=>s+x.total, 0),
    Inflow:  data.inflows .filter(x=>getMonthLabel(x.date)===m).reduce((s,x)=>s+x.amount,0),
    Outflow: data.outflows.filter(x=>getMonthLabel(x.date)===m).reduce((s,x)=>s+x.amount,0),
  })), [data])

  const salesSpark  = monthlyArr.map(m=>m.Sales)
  const inflowSpark = monthlyArr.map(m=>m.Inflow)

  // Expense donut
  const expenseData = useMemo(()=>{
    const cats: Record<string,number>={}
    data.outflows.filter(x=>inRange(x.date,activeDateRange)).forEach(x=>{cats[x.category]=(cats[x.category]??0)+x.amount})
    return Object.entries(cats).map(([name,value])=>({name,value})).sort((a,b)=>b.value-a.value)
  },[data,activeDateRange])

  // Collections funnel
  const invoiced   = totalSales
  const collected  = totalSales - pendingReceipts
  const reconciled = data.bankStatements.filter(x=>x.matched&&inRange(x.date,activeDateRange)).reduce((s,x)=>s+x.amount,0)

  // Expense segmented bar
  const expenseSegments = expenseData.slice(0,5).map((e,i)=>({ label:e.name, value:e.value, color:DONUT_COLORS[i%DONUT_COLORS.length] }))

  // Revenue heatmap data (daily inflow + sales)
  const heatmapData = useMemo(()=>{
    const map: Record<string,number>={}
    data.inflows.forEach(x=>{ map[x.date]=(map[x.date]??0)+x.amount })
    data.sales.forEach(x=>{ map[x.date]=(map[x.date]??0)+x.total })
    return Object.entries(map).map(([date,amount])=>({date,amount}))
  },[data])

  // Recent activity feed
  const recentActivity = useMemo(()=>[
    ...data.inflows .map(x=>({...x,_sign: 1, _type:'Inflow' })),
    ...data.outflows.map(x=>({...x,_sign:-1, _type:'Outflow'})),
    ...data.sales   .map(x=>({...x,_sign: 1, _type:'Sale', amount: x.total })),
  ].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).slice(0,10),[data])

  const isVisible = (id: string) => widgetConfig.find(w=>w.id===id)?.visible !== false
  const lowCash    = pettyCashBalance < 5000
  const unrecConc  = data.bankStatements.filter(x=>!x.matched).length
  const overdueCust= data.customers.filter(x=>x.status==='Overdue').length

  return (
    <div className="space-y-5">
      {/* Greeting + Live clock */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="text-lg font-bold text-[var(--color-text)]" style={{ fontFamily:'var(--font-heading)' }}>
            {greeting(currentUser.name)}
          </div>
          <LiveClock />
        </div>
        {/* Demo mode toggle */}
        {currentUser.role === 'admin' && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => useAppStore.getState().setDemoMode(!demoMode)}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${demoMode ? 'bg-amber-500 text-white border-amber-500' : 'border-[var(--color-border)] text-[var(--color-muted)] hover:bg-[var(--color-border)]'}`}
            >
              <Zap size={12}/> {demoMode ? 'Demo ON' : 'Live Demo'}
            </button>
            <button
              onClick={() => setPresentationMode(!presentationMode)}
              className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-colors ${presentationMode ? 'bg-[var(--color-brand)] text-white border-[var(--color-brand)]' : 'border-[var(--color-border)] text-[var(--color-muted)] hover:bg-[var(--color-border)]'}`}
            >
              <Trophy size={12}/> {presentationMode ? 'Presenting' : 'Present'}
            </button>
          </div>
        )}
      </div>

      {/* KPI row */}
      {isVisible('kpi-row') && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="col-span-2">
            <KpiCard label="Net Profit" value={netProfit} format={inr}
              delta={profitDelta} caption="vs prev period" hero
              sparkData={monthlyArr.map(m=>m.Inflow-m.Outflow)} delay={0}
              icon={netProfit>=0 ? <TrendingUp size={15} className="text-white"/> : <TrendingDown size={15} className="text-white"/>}
            />
          </div>
          <KpiCard label="Total Sales"    value={totalSales}      format={inr} delta={salesDelta}  sparkData={salesSpark}  color={COLORS.brand}   icon={<DollarSign    size={14} className="text-blue-500"/>}    delay={1}/>
          <KpiCard label="Total Inflow"   value={totalInflow}     format={inr}                     sparkData={inflowSpark} color={COLORS.success}  icon={<ArrowUpCircle size={14} className="text-emerald-500"/>} delay={2}/>
          <KpiCard label="Total Outflow"  value={totalOutflow}    format={inr}                                             color={COLORS.danger}   icon={<ArrowDownCircle size={14} className="text-red-400"/>}   delay={3}/>
          <KpiCard label="Salary Payable" value={pendingPayroll}  format={inr}                                             color={COLORS.indigo}   icon={<Users  size={14} className="text-indigo-500"/>}         delay={4}/>
        </div>
      )}

      {/* Main chart */}
      {isVisible('sales-chart') && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-2">
            <div className="flex items-start justify-between gap-3 mb-4 flex-wrap">
              <div>
                <div className="text-xs text-[var(--color-muted)] uppercase tracking-wide mb-1">Sales vs Expenses — 6 months</div>
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-2xl font-bold tabnum" style={{fontFamily:'var(--font-heading)'}}>{inr(totalSales)}</span>
                  <span className="text-sm text-[var(--color-muted)]">vs</span>
                  <span className="text-2xl font-bold tabnum text-red-500" style={{fontFamily:'var(--font-heading)'}}>{inr(totalOutflow)}</span>
                </div>
              </div>
              <div className="flex gap-1 p-0.5 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)]">
                {(['Day','Week','Month'] as Period[]).map(p=>(
                  <button key={p} onClick={()=>setPeriod(p)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${period===p?'bg-white shadow text-[var(--color-brand)] dark:bg-[var(--color-surface)]':'text-[var(--color-muted)] hover:text-[var(--color-text)]'}`}>
                    {p}
                  </button>
                ))}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={monthlyArr}>
                <defs>
                  <linearGradient id="gS" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={COLORS.brand}  stopOpacity={0.25}/>
                    <stop offset="95%" stopColor={COLORS.brand}  stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="gO" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={COLORS.danger} stopOpacity={0.18}/>
                    <stop offset="95%" stopColor={COLORS.danger} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)"/>
                <XAxis dataKey="month" tick={{fontSize:10}} tickLine={false} axisLine={false}/>
                <YAxis tick={{fontSize:10}} tickLine={false} axisLine={false} tickFormatter={v=>`₹${(v/1000).toFixed(0)}k`} width={44}/>
                <Tooltip formatter={inrFormatter} contentStyle={{borderRadius:12,border:'1px solid var(--color-border)',background:'var(--color-surface)',boxShadow:'var(--shadow-card)'}}/>
                <Area type="monotone" dataKey="Sales"   stroke={COLORS.brand}  fill="url(#gS)" strokeWidth={2} dot={false} activeDot={{r:4}}/>
                <Area type="monotone" dataKey="Outflow" stroke={COLORS.danger} fill="url(#gO)" strokeWidth={2} dot={false} activeDot={{r:4}}/>
              </AreaChart>
            </ResponsiveContainer>
          </Card>

          {isVisible('expense-donut') && (
            <Card>
              <div className="text-xs text-[var(--color-muted)] uppercase tracking-wide mb-3">Expense Breakdown</div>
              {expenseData.length > 0 ? (
                <ResponsiveContainer width="100%" height={180}>
                  <PieChart>
                    <Pie data={expenseData} cx="50%" cy="45%" innerRadius={50} outerRadius={72} paddingAngle={3} dataKey="value">
                      {expenseData.map((_,i)=><Cell key={i} fill={DONUT_COLORS[i%DONUT_COLORS.length]}/>)}
                    </Pie>
                    <Tooltip formatter={inrFormatter}/>
                    <Legend iconType="circle" iconSize={8} wrapperStyle={{fontSize:10}}/>
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex flex-col items-center justify-center h-40 text-[var(--color-muted)]">
                  <DollarSign size={28} className="mb-2 opacity-30"/>
                  <span className="text-sm">No expense data</span>
                </div>
              )}
            </Card>
          )}
        </div>
      )}

      {/* Revenue heatmap */}
      <Card>
        <RevenueHeatmap data={heatmapData}/>
      </Card>

      {/* Second row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isVisible('inflow-bar') && (
          <Card>
            <div className="text-xs text-[var(--color-muted)] uppercase tracking-wide mb-3">Inflow vs Outflow</div>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={monthlyArr}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)"/>
                <XAxis dataKey="month" tick={{fontSize:10}} tickLine={false} axisLine={false}/>
                <YAxis tick={{fontSize:10}} tickLine={false} axisLine={false} tickFormatter={v=>`₹${(v/1000).toFixed(0)}k`} width={40}/>
                <Tooltip formatter={inrFormatter}/>
                <Bar dataKey="Inflow"  fill={COLORS.brand}  radius={[4,4,0,0]}/>
                <Bar dataKey="Outflow" fill={COLORS.danger} radius={[4,4,0,0]}/>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        )}

        {isVisible('funnel') && (
          <Card>
            <div className="text-xs text-[var(--color-muted)] uppercase tracking-wide mb-3">Collections Funnel</div>
            <FunnelBars steps={[
              {label:'Invoiced',  value:invoiced},
              {label:'Due',       value:pendingReceipts, color:COLORS.warning},
              {label:'Collected', value:collected,       color:COLORS.success},
              {label:'Reconciled',value:reconciled,      color:COLORS.indigo},
            ]}/>
          </Card>
        )}

        {isVisible('gauge-petty') && (
          <GaugeCard
            label="Petty Cash Used"
            used={pettyCashTotal-pettyCashBalance}
            total={Math.max(pettyCashTotal,1)}
            color={lowCash ? COLORS.danger : COLORS.teal}
            caption={lowCash ? 'Low — please top up' : `${inr(pettyCashBalance)} remaining`}
          />
        )}
      </div>

      {/* Branch leaderboard + Smart insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {selectedBusinessId !== 'all' && (
          <Card>
            <div className="text-xs text-[var(--color-muted)] uppercase tracking-wide mb-4 flex items-center gap-2">
              <Trophy size={12} className="text-amber-500"/> Branch Leaderboard
            </div>
            <BranchLeaderboard businessId={selectedBusinessId}/>
          </Card>
        )}
        <SmartInsights data={data}/>
      </div>

      {/* Expense segmented bar + recent activity */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {expenseSegments.length > 0 && (
          <Card>
            <div className="text-xs text-[var(--color-muted)] uppercase tracking-wide mb-4">Expense Sources</div>
            <SegmentedBar segments={expenseSegments}/>
          </Card>
        )}

        {isVisible('recent-tx') && (
          <Card>
            <div className="text-xs text-[var(--color-muted)] uppercase tracking-wide mb-3">Activity Feed</div>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {recentActivity.length === 0 ? (
                <div className="text-sm text-[var(--color-muted)] py-4 text-center">No recent activity</div>
              ) : recentActivity.map((tx,i)=>(
                <motion.div key={tx.id} layout
                  initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} transition={{delay:i*0.03}}
                  className="flex items-start justify-between gap-2 py-1.5 border-b border-[var(--color-border)] last:border-0"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--color-text)] truncate">{(tx as {description?:string}).description ?? (tx as {invoiceNo?:string}).invoiceNo}</div>
                    <div className="text-[11px] text-[var(--color-muted)]" title={tx.createdAt}>
                      {fmtRelative(tx.createdAt)} · {(tx as { category?: string; _type: string }).category ?? (tx as { _type: string })._type}
                    </div>
                  </div>
                  <div className={`text-sm font-semibold tabnum ml-2 flex-shrink-0 ${(tx as {_sign:number})._sign>0?'text-emerald-600':'text-red-500'}`}>
                    {(tx as {_sign:number})._sign>0?'+':'-'}{inr(tx.amount)}
                  </div>
                </motion.div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Payroll gauge + alerts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isVisible('gauge-payroll') && (
          <GaugeCard label="Payroll Processed" used={monthlyPayroll-pendingPayroll} total={Math.max(monthlyPayroll,1)}
            color={COLORS.indigo} caption={`${inr(pendingPayroll)} pending`}/>
        )}

        {isVisible('alerts') && (lowCash||unrecConc>0||overdueCust>0||pendingReceipts>0) && (
          <Card className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3 text-xs text-[var(--color-muted)] uppercase tracking-wide">
              <AlertTriangle size={13} className="text-amber-500"/> Alerts
            </div>
            <div className="space-y-2">
              {lowCash         && <div className="flex items-center gap-2 text-sm text-amber-700  bg-amber-50  dark:bg-amber-950 dark:text-amber-300  px-3 py-2 rounded-xl"><AlertTriangle size={13}/> Petty cash below ₹5,000</div>}
              {unrecConc > 0   && <div className="flex items-center gap-2 text-sm text-blue-700   bg-blue-50   dark:bg-blue-950   dark:text-blue-300   px-3 py-2 rounded-xl"><AlertTriangle size={13}/> {unrecConc} unreconciled bank entries</div>}
              {overdueCust > 0 && <div className="flex items-center gap-2 text-sm text-red-700    bg-red-50    dark:bg-red-950    dark:text-red-300    px-3 py-2 rounded-xl"><AlertTriangle size={13}/> {overdueCust} overdue customer{overdueCust>1?'s':''}</div>}
              {pendingReceipts>0&& <div className="flex items-center gap-2 text-sm text-orange-700 bg-orange-50 dark:bg-orange-950 dark:text-orange-300 px-3 py-2 rounded-xl"><AlertTriangle size={13}/> {inr(pendingReceipts)} in pending receipts</div>}
            </div>
          </Card>
        )}
      </div>
    </div>
  )
}
