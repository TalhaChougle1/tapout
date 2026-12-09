import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { useAppStore, useFilteredData } from '@/store/appStore'
import { inRange } from '@/utils/dateRange'
import { inr, pctChange } from '@/utils/format'
import { inrFormatter } from '@/utils/chartHelpers'
import KpiCard from '@/components/ui/KpiCard'
import GaugeCard from '@/components/ui/GaugeCard'
import SegmentedBar from '@/components/ui/SegmentedBar'
import FunnelBars from '@/components/ui/FunnelBars'
import Card from '@/components/ui/Card'
import StatusChip from '@/components/StatusChip'
import { fmtDate } from '@/utils/format'
import { COLORS } from '@/styles/tokens'
import { AlertTriangle, TrendingUp, TrendingDown, DollarSign, ArrowUpCircle, ArrowDownCircle, Users, Wallet } from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
  ReferenceLine, Brush,
} from 'recharts'
import { format, addMonths, parseISO, startOfMonth } from 'date-fns'

const MONTH_LABELS = ['','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
function getMonth(d: string) {
  try { return format(startOfMonth(parseISO(d)), 'MMM yy') } catch { return '' }
}

const DONUT_COLORS = [COLORS.brand, COLORS.brandDark, COLORS.indigo, COLORS.teal, COLORS.warning, COLORS.brandLight]

type Period = 'Day' | 'Week' | 'Month'

export default function SingleDashboard() {
  const { activeDateRange, widgetConfig } = useAppStore()
  const data = useFilteredData()
  const [period, setPeriod] = useState<Period>('Month')

  const rangeMs   = new Date(activeDateRange.to).getTime() - new Date(activeDateRange.from).getTime()
  const prevTo    = new Date(new Date(activeDateRange.from).getTime() - 1).toISOString().slice(0,10)
  const prevFrom  = new Date(new Date(activeDateRange.from).getTime() - rangeMs - 86400000).toISOString().slice(0,10)
  const prevRange = { from: prevFrom, to: prevTo, label: 'prev' }

  const totalInflow      = data.inflows .filter(x => inRange(x.date, activeDateRange)).reduce((s,x)=>s+x.amount,0)
  const totalOutflow     = data.outflows.filter(x => inRange(x.date, activeDateRange)).reduce((s,x)=>s+x.amount,0)
  const totalSales       = data.sales   .filter(x => inRange(x.date, activeDateRange)).reduce((s,x)=>s+x.total, 0)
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

  // 6-month sparklines
  const monthlyArr = useMemo(() => {
    const months: string[] = []; for(let i=5;i>=0;i--) months.push(format(addMonths(new Date('2026-12-01'),-i),'MMM yy'))
    return months.map(m=>({
      month: m,
      Sales:   data.sales   .filter(x=>getMonth(x.date)===m).reduce((s,x)=>s+x.total, 0),
      Inflow:  data.inflows .filter(x=>getMonth(x.date)===m).reduce((s,x)=>s+x.amount,0),
      Outflow: data.outflows.filter(x=>getMonth(x.date)===m).reduce((s,x)=>s+x.amount,0),
    }))
  },[data])

  const salesSpark  = monthlyArr.map(m=>m.Sales)
  const inflowSpark = monthlyArr.map(m=>m.Inflow)

  // Expense donut
  const expenseData = useMemo(()=>{
    const cats: Record<string,number>={}
    data.outflows.filter(x=>inRange(x.date,activeDateRange)).forEach(x=>{cats[x.category]=(cats[x.category]??0)+x.amount})
    return Object.entries(cats).map(([name,value])=>({name,value}))
  },[data,activeDateRange])

  // Collections funnel
  const invoiced  = totalSales
  const due       = pendingReceipts
  const collected = totalSales - pendingReceipts
  const reconciled= data.bankStatements.filter(x=>x.matched).reduce((s,x)=>s+x.amount,0)

  // Expense segmented bar
  const expenseSegments = expenseData.slice(0,5).map((e,i)=>({
    label: e.name, value: e.value, color: DONUT_COLORS[i % DONUT_COLORS.length],
  }))

  // Recent transactions
  const recentTx = useMemo(()=>[
    ...data.inflows .map(x=>({...x,_sign:1,  _type:'Inflow'})),
    ...data.outflows.map(x=>({...x,_sign:-1, _type:'Outflow'})),
  ].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,8),[data])

  // Alerts
  const lowCash    = pettyCashBalance < 5000
  const unrecConc  = data.bankStatements.filter(x=>!x.matched).length
  const overdueCust= data.customers.filter(x=>x.status==='Overdue').length

  const isVisible = (id: string) => widgetConfig.find(w=>w.id===id)?.visible !== false

  return (
    <div className="space-y-5">
      {/* KPI row */}
      {isVisible('kpi-row') && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="col-span-2">
            <KpiCard label="Net Profit" value={netProfit} format={inr}
              delta={profitDelta} caption="vs prev period"
              hero sparkData={monthlyArr.map(m=>m.Inflow-m.Outflow)} delay={0}
              icon={netProfit>=0 ? <TrendingUp size={15} className="text-white"/> : <TrendingDown size={15} className="text-white"/>}
            />
          </div>
          <KpiCard label="Total Sales"    value={totalSales}      format={inr} delta={salesDelta}  sparkData={salesSpark}  color={COLORS.brand}   icon={<DollarSign    size={14} className="text-blue-500"/>}    delay={1}/>
          <KpiCard label="Total Inflow"   value={totalInflow}     format={inr}                     sparkData={inflowSpark} color={COLORS.success}  icon={<ArrowUpCircle size={14} className="text-emerald-500"/>} delay={2}/>
          <KpiCard label="Total Outflow"  value={totalOutflow}    format={inr}                                             color={COLORS.danger}   icon={<ArrowDownCircle size={14} className="text-red-400"/>}   delay={3}/>
          <KpiCard label="Salary Payable" value={pendingPayroll}  format={inr}                                             color={COLORS.indigo}   icon={<Users  size={14} className="text-indigo-500"/>}         delay={4}/>
        </div>
      )}

      {/* Main chart + donut */}
      {isVisible('sales-chart') && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card className="lg:col-span-2">
            <div className="flex items-start justify-between gap-3 mb-4 flex-wrap">
              <div>
                <div className="text-xs text-[var(--color-muted)] uppercase tracking-wide mb-1">Sales vs Expenses</div>
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-2xl font-bold tabnum" style={{fontFamily:'var(--font-heading)'}}>{inr(totalSales)}</span>
                  <span className="text-sm text-[var(--color-muted)]">vs</span>
                  <span className="text-2xl font-bold tabnum text-red-500" style={{fontFamily:'var(--font-heading)'}}>{inr(totalOutflow)}</span>
                </div>
              </div>
              <div className="flex gap-1 p-0.5 bg-[var(--color-page-bg)] rounded-xl border border-[var(--color-border)]">
                {(['Day','Week','Month'] as Period[]).map(p => (
                  <button key={p} onClick={()=>setPeriod(p)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${period===p?'bg-white shadow text-[var(--color-brand)]':'text-[var(--color-muted)] hover:text-[var(--color-text)]'}`}>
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
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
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
              ) : <div className="flex items-center justify-center h-40 text-[var(--color-muted)] text-sm">No data</div>}
            </Card>
          )}
        </div>
      )}

      {/* Second row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Inflow vs Outflow bar */}
        {isVisible('inflow-bar') && (
          <Card className="md:col-span-1 lg:col-span-1">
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

        {/* Collections funnel */}
        {isVisible('funnel') && (
          <Card>
            <div className="text-xs text-[var(--color-muted)] uppercase tracking-wide mb-3">Collections Funnel</div>
            <FunnelBars steps={[
              {label:'Invoiced', value:invoiced},
              {label:'Due',      value:due, color:COLORS.warning},
              {label:'Collected',value:collected, color:COLORS.success},
              {label:'Reconciled',value:reconciled, color:COLORS.indigo},
            ]}/>
          </Card>
        )}

        {/* Petty cash gauge */}
        {isVisible('gauge-petty') && (
          <GaugeCard
            label="Petty Cash Used"
            used={pettyCashTotal - pettyCashBalance}
            total={pettyCashTotal}
            color={pettyCashBalance < 5000 ? COLORS.danger : COLORS.teal}
            caption={pettyCashBalance < 5000 ? 'Low — please top up' : `₹${(pettyCashBalance/1000).toFixed(0)}k remaining`}
          />
        )}
      </div>

      {/* Third row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Expense segmented bar */}
        {expenseSegments.length > 0 && (
          <Card>
            <div className="text-xs text-[var(--color-muted)] uppercase tracking-wide mb-4">Expense Sources</div>
            <SegmentedBar segments={expenseSegments} />
          </Card>
        )}

        {/* Recent transactions */}
        {isVisible('recent-tx') && (
          <Card>
            <div className="text-xs text-[var(--color-muted)] uppercase tracking-wide mb-3">Recent Transactions</div>
            <div className="space-y-2">
              {recentTx.map((tx,i)=>(
                <div key={i} className="flex items-start justify-between gap-2 py-1.5 border-b border-[var(--color-border)] last:border-0">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--color-text)] truncate">{tx.description}</div>
                    <div className="text-[11px] text-[var(--color-muted)]">{fmtDate(tx.date)} · {tx.category}</div>
                  </div>
                  <div className={`text-sm font-semibold tabnum ml-2 flex-shrink-0 ${(tx as {_sign:number})._sign>0?'text-emerald-600':'text-red-500'}`}>
                    {(tx as {_sign:number})._sign>0?'+':'-'}{inr(tx.amount)}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* Payroll gauge + alerts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {isVisible('gauge-payroll') && (
          <GaugeCard label="Payroll Processed" used={monthlyPayroll-pendingPayroll} total={monthlyPayroll}
            color={COLORS.indigo} caption={`${inr(pendingPayroll)} pending`}/>
        )}

        {isVisible('alerts') && (lowCash || unrecConc > 0 || overdueCust > 0 || pendingReceipts > 0) && (
          <Card className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3 text-xs text-[var(--color-muted)] uppercase tracking-wide">
              <AlertTriangle size={13} className="text-amber-500"/> Alerts
            </div>
            <div className="space-y-2">
              {lowCash         && <div className="flex items-center gap-2 text-sm text-amber-700  bg-amber-50  dark:bg-amber-950 dark:text-amber-300  px-3 py-2 rounded-xl"><AlertTriangle size={13}/> Petty cash below ₹5,000 — top up needed</div>}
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
