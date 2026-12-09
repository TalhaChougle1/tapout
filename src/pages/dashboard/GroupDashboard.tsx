import { useMemo } from 'react'
import { motion } from 'framer-motion'
import { useAppStore } from '@/store/appStore'
import { inr } from '@/utils/format'
import { inrFormatter } from '@/utils/chartHelpers'
import KpiCard from '@/components/ui/KpiCard'
import Card from '@/components/ui/Card'
import { BUSINESSES } from '@/config/businesses'
import type { BusinessId } from '@/types'
import { TrendingUp, DollarSign, ArrowUpCircle, ArrowDownCircle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { COLORS } from '@/styles/tokens'

export default function GroupDashboard() {
  const store = useAppStore()
  const { setSelectedBusiness } = store

  const bizStats = useMemo(() => BUSINESSES.map(biz => {
    const inflows  = store.inflows .filter(x=>x.businessId===biz.id)
    const outflows = store.outflows.filter(x=>x.businessId===biz.id)
    const sales    = store.sales   .filter(x=>x.businessId===biz.id)
    const totalInflow  = inflows .reduce((s,x)=>s+x.amount,0)
    const totalOutflow = outflows.reduce((s,x)=>s+x.amount,0)
    const totalSales   = sales   .reduce((s,x)=>s+x.total, 0)
    return { biz, totalInflow, totalOutflow, totalSales, net: totalInflow - totalOutflow }
  }), [store])

  const groupInflow  = bizStats.reduce((s,x)=>s+x.totalInflow, 0)
  const groupOutflow = bizStats.reduce((s,x)=>s+x.totalOutflow,0)
  const groupSales   = bizStats.reduce((s,x)=>s+x.totalSales,  0)
  const groupNet     = groupInflow - groupOutflow

  const chartData = bizStats.map(bs=>({
    name:     bs.biz.name.split(' ')[0],
    Revenue:  bs.totalInflow,
    Expenses: bs.totalOutflow,
    Profit:   bs.net,
  }))

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="col-span-2">
          <KpiCard label="Group Net Profit" value={groupNet} format={inr} hero
            icon={<TrendingUp size={15} className="text-white"/>} delay={0}/>
        </div>
        <KpiCard label="Group Sales"   value={groupSales}   format={inr} color={COLORS.brand}   icon={<DollarSign      size={14} className="text-blue-500"/>}    delay={1}/>
        <KpiCard label="Total Inflow"  value={groupInflow}  format={inr} color={COLORS.success}  icon={<ArrowUpCircle   size={14} className="text-emerald-500"/>} delay={2}/>
      </div>

      <Card>
        <div className="text-xs text-[var(--color-muted)] uppercase tracking-wide mb-4">Business Comparison</div>
        <ResponsiveContainer width="100%" height={240}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)"/>
            <XAxis dataKey="name" tick={{fontSize:11}} tickLine={false} axisLine={false}/>
            <YAxis tick={{fontSize:10}} tickLine={false} axisLine={false} tickFormatter={v=>`₹${(v/1000).toFixed(0)}k`} width={44}/>
            <Tooltip formatter={inrFormatter}/>
            <Legend />
            <Bar dataKey="Revenue"  fill={COLORS.brand}   radius={[4,4,0,0]}/>
            <Bar dataKey="Expenses" fill={COLORS.danger}  radius={[4,4,0,0]}/>
            <Bar dataKey="Profit"   fill={COLORS.success} radius={[4,4,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {bizStats.map(({biz,totalInflow,totalOutflow,totalSales,net},i)=>(
          <motion.button
            key={biz.id}
            onClick={()=>setSelectedBusiness(biz.id as BusinessId)}
            className="card text-left p-5 card-hover cursor-pointer"
            style={{borderTop:`3px solid ${biz.accent}`}}
            initial={{opacity:0,y:12}} animate={{opacity:1,y:0}}
            transition={{delay:i*0.08,type:'spring',stiffness:300,damping:28}}
            whileTap={{scale:0.98}}
          >
            <div className="flex items-center gap-3 mb-3">
              <span className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black flex-shrink-0"
                style={{background:biz.accent,color:biz.accentText}}>
                {biz.name.slice(0,2).toUpperCase()}
              </span>
              <div>
                <div className="font-bold text-[var(--color-text)] text-sm" style={{fontFamily:'var(--font-heading)'}}>{biz.name}</div>
                <div className="text-xs text-[var(--color-muted)]">{biz.branches.length} branches · tap to view</div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div><span className="text-[var(--color-muted)]">Sales</span><div className="font-bold tabnum">{inr(totalSales)}</div></div>
              <div><span className="text-[var(--color-muted)]">Net Profit</span>
                <div className={`font-bold tabnum ${net>=0?'text-emerald-600':'text-red-500'}`}>{inr(net)}</div>
              </div>
              <div><span className="text-[var(--color-muted)]">Inflow</span><div className="font-bold tabnum">{inr(totalInflow)}</div></div>
              <div><span className="text-[var(--color-muted)]">Outflow</span><div className="font-bold tabnum">{inr(totalOutflow)}</div></div>
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  )
}
