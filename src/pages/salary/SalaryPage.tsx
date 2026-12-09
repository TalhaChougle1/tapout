import { inrFormatter, kFormatter } from '@/utils/chartHelpers'
import { useState, useMemo } from 'react'
import { useAppStore, useFilteredData } from '@/store/appStore'
import { useToast } from '@/components/Toast'
import DataTable from '@/components/Table'
import Modal from '@/components/Modal'
import PageHeader from '@/components/PageHeader'
import StatusChip from '@/components/StatusChip'
import KpiCard from '@/components/KpiCard'
import { inr, fmtDate, fmtMonth } from '@/utils/format'
import type { Employee, Payroll } from '@/types'
import { Plus, Pencil, Trash2, Play, Printer } from 'lucide-react'
import { BUSINESSES, getConfig } from '@/config/businesses'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import Logo from '@/components/Logo'
import { Users } from 'lucide-react'

function uid() { return Math.random().toString(36).slice(2, 8) }

export default function SalaryPage() {
  const { employees, payroll } = useFilteredData()
  const { addEmployee, updateEmployee, deleteEmployee, processPayroll, updatePayrollRow, deletePayrollRow, selectedBusinessId, selectedBranchId } = useAppStore()
  const { toast } = useToast()
  const bizId = selectedBusinessId === 'all' ? 'tapout' : selectedBusinessId
  const config = getConfig(bizId)

  const [month, setMonth] = useState('2026-12')
  const [processing, setProcessing] = useState(false)
  const [empModal, setEmpModal] = useState(false)
  const [editingEmp, setEditingEmp] = useState<Employee | null>(null)
  const [payslipModal, setPayslipModal] = useState<Payroll | null>(null)

  const emptyEmp = () => ({ name: '', role: config.employeeRoles[0], basic: '', hra: '', otherAllowances: '', pf: '', esi: '', tds: '', incentive: '' })
  const [empForm, setEmpForm] = useState(emptyEmp())
  const ef = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setEmpForm(p => ({ ...p, [k]: e.target.value }))

  const monthPayroll = payroll.filter(p => p.month === month)
  const totalNet = monthPayroll.reduce((s, p) => s + p.netPay, 0)
  const totalPaid = monthPayroll.filter(p => p.status === 'Paid').reduce((s, p) => s + p.netPay, 0)
  const pendingCount = monthPayroll.filter(p => p.status === 'Pending').length

  const branchData = useMemo(() => {
    const map: Record<string, number> = {}
    monthPayroll.forEach(p => { map[p.branchId] = (map[p.branchId] ?? 0) + p.netPay })
    return Object.entries(map).map(([branchId, amount]) => ({ branch: branchId.split('-').slice(1).join(' '), amount }))
  }, [monthPayroll])

  const handleProcess = () => {
    setProcessing(true)
    setTimeout(() => {
      processPayroll(month, selectedBusinessId, selectedBranchId)
      setProcessing(false)
      toast(`Payroll processed for ${fmtMonth(month)}`)
    }, 1200)
  }

  const handleSaveEmp = () => {
    if (!empForm.name) { toast('Name required', 'error'); return }
    const branchId = selectedBranchId === 'all' ? (BUSINESSES.find(b => b.id === bizId)?.branches[0].id ?? '') : selectedBranchId
    const basic = Number(empForm.basic), hra = Number(empForm.hra), other = Number(empForm.otherAllowances)
    const pf = Number(empForm.pf), esi = Number(empForm.esi), tds = Number(empForm.tds), incentive = Number(empForm.incentive)
    const netPay = basic + hra + other + incentive - pf - esi - tds
    if (editingEmp) {
      updateEmployee({ ...editingEmp, name: empForm.name, role: empForm.role, basic, hra, otherAllowances: other, pf, esi, tds, incentive, netPay })
      toast('Employee updated')
    } else {
      addEmployee({ id: 'e-' + uid(), businessId: bizId as 'tapout'|'urbanthread'|'fuelnutrition', branchId, name: empForm.name, role: empForm.role, basic, hra, otherAllowances: other, pf, esi, tds, incentive, netPay })
      toast('Employee added')
    }
    setEmpModal(false)
  }

  return (
    <div>
      <PageHeader
        title="Salary"
        action={
          <button onClick={() => { setEditingEmp(null); setEmpForm(emptyEmp()); setEmpModal(true) }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded-xl hover:bg-blue-700">
            <Plus size={16} /> Add Employee
          </button>
        }
      />

      {/* Controls */}
      <div className="flex items-center gap-4 mb-5 flex-wrap">
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-gray-600">Month</label>
          <input type="month" value={month} onChange={e => setMonth(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
        </div>
        <button
          onClick={handleProcess}
          disabled={processing || pendingCount === 0}
          className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl transition-colors ${
            pendingCount > 0 ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'bg-gray-100 text-gray-400 cursor-not-allowed'
          }`}
        >
          {processing ? (
            <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Processing...</span>
          ) : (
            <><Play size={14} /> Process Payroll ({pendingCount} pending)</>
          )}
        </button>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <KpiCard label="Total Payroll" value={inr(totalNet)} icon={<Users size={16} className="text-indigo-500" />} color="#6366F1" />
        <KpiCard label="Paid" value={inr(totalPaid)} color="#10B981" />
        <KpiCard label="Pending" value={inr(totalNet - totalPaid)} color="#F59E0B" />
        <KpiCard label="Employees" value={String(employees.length)} color="#00AEEF" />
      </div>

      {/* Branch chart */}
      {branchData.length > 0 && (
        <div className="bg-white rounded-2xl p-5 card-shadow mb-5">
          <h3 className="text-sm font-bold text-gray-700 mb-3" style={{ fontFamily: 'var(--font-heading)' }}>Branch-wise Payroll</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={branchData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#F0F4FF" />
              <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={v => `₹${(v/1000).toFixed(0)}k`} />
              <YAxis dataKey="branch" type="category" tick={{ fontSize: 11 }} width={80} />
              <Tooltip formatter={inrFormatter} />
              <Bar dataKey="amount" fill="#6366F1" radius={[0,4,4,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Payroll table for selected month */}
      <div className="mb-6">
        <h3 className="text-sm font-bold text-gray-700 mb-3" style={{ fontFamily: 'var(--font-heading)' }}>Payroll — {fmtMonth(month)}</h3>
        <DataTable
          data={monthPayroll as unknown[]}
          csvFilename={`payroll-${month}.csv`}
          emptyMessage="No payroll records for this month in the current view."
          columns={[
            { key: 'employeeName', header: 'Employee', primary: true },
            { key: 'basic',     header: 'Basic',     render: r => <span className="tabnum">{inr((r as Payroll).basic)}</span> },
            { key: 'hra',       header: 'HRA',       render: r => <span className="tabnum">{inr((r as Payroll).hra)}</span>,       hideOnMobile: true },
            { key: 'incentive', header: 'Incentive', render: r => <span className="tabnum">{inr((r as Payroll).incentive)}</span>, hideOnMobile: true },
            { key: 'pf',        header: 'PF',        render: r => <span className="tabnum text-red-500">-{inr((r as Payroll).pf)}</span>,  hideOnMobile: true },
            { key: 'tds',       header: 'TDS',       render: r => <span className="tabnum text-red-500">-{inr((r as Payroll).tds)}</span>, hideOnMobile: true },
            { key: 'netPay',    header: 'Net Pay',   render: r => <span className="tabnum font-bold">{inr((r as Payroll).netPay)}</span> },
            { key: 'status',    header: 'Status',    render: r => <StatusChip status={(r as Payroll).status} /> },
            { key: '_actions',  header: '', sortable: false,
              render: r => (
                <div className="flex gap-1">
                  <button onClick={() => setPayslipModal(r as Payroll)} className="p-1.5 text-gray-400 hover:text-blue-600 rounded-lg" title="Payslip"><Printer size={13} /></button>
                  <button onClick={() => { deletePayrollRow((r as Payroll).id); toast('Record deleted', 'info') }} className="p-1.5 text-gray-400 hover:text-red-500 rounded-lg" title="Delete"><Trash2 size={13} /></button>
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* Employee table */}
      <div>
        <h3 className="text-sm font-bold text-gray-700 mb-3" style={{ fontFamily: 'var(--font-heading)' }}>Employee Master</h3>
        <DataTable
          data={employees as unknown[]}
          csvFilename="employees.csv"
          columns={[
            { key: 'name', header: 'Name' },
            { key: 'role', header: 'Role' },
            { key: 'basic', header: 'Basic', render: r => <span className="tabnum">{inr((r as Employee).basic)}</span> },
            { key: 'netPay', header: 'Net Pay', render: r => <span className="tabnum font-bold">{inr((r as Employee).netPay)}</span> },
            { key: '_actions', header: '', sortable: false, render: r => (
              <div className="flex gap-1">
                <button onClick={() => { setEditingEmp(r as Employee); setEmpForm({ name: (r as Employee).name, role: (r as Employee).role, basic: String((r as Employee).basic), hra: String((r as Employee).hra), otherAllowances: String((r as Employee).otherAllowances), pf: String((r as Employee).pf), esi: String((r as Employee).esi), tds: String((r as Employee).tds), incentive: String((r as Employee).incentive) }); setEmpModal(true) }} className="p-1.5 text-gray-400 hover:text-blue-600 rounded"><Pencil size={14} /></button>
                <button onClick={() => { deleteEmployee((r as Employee).id); toast('Deleted', 'info') }} className="p-1.5 text-gray-400 hover:text-red-500 rounded"><Trash2 size={14} /></button>
              </div>
            )},
          ]}
        />
      </div>

      {/* Employee Modal */}
      <Modal open={empModal} onClose={() => setEmpModal(false)} title={editingEmp ? 'Edit Employee' : 'Add Employee'} size="lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-gray-600 block mb-1">Name</label>
            <input value={empForm.name} onChange={ef('name')} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-600 block mb-1">Role</label>
            <select value={empForm.role} onChange={ef('role')} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none">
              {config.employeeRoles.map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
          {[{ k:'basic', l:'Basic' }, { k:'hra', l:'HRA' }, { k:'otherAllowances', l:'Other Allow.' }, { k:'incentive', l:'Incentive' }, { k:'pf', l:'PF Deduction' }, { k:'esi', l:'ESI Deduction' }, { k:'tds', l:'TDS Deduction' }].map(({ k, l }) => (
            <div key={k}>
              <label className="text-xs font-medium text-gray-600 block mb-1">{l} (₹)</label>
              <input type="number" value={(empForm as Record<string,string>)[k]} onChange={ef(k)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm tabnum focus:outline-none focus:ring-2 focus:ring-blue-200" />
            </div>
          ))}
        </div>
        <div className="flex gap-3 mt-5">
          <button onClick={() => setEmpModal(false)} className="flex-1 py-2.5 text-sm text-gray-600 border border-gray-200 rounded-xl hover:bg-gray-50">Cancel</button>
          <button onClick={handleSaveEmp} className="flex-1 py-2.5 text-sm font-semibold bg-blue-600 text-white rounded-xl hover:bg-blue-700">Save</button>
        </div>
      </Modal>

      {/* Payslip Modal */}
      <Modal open={!!payslipModal} onClose={() => setPayslipModal(null)} title="Payslip" size="md">
        {payslipModal && (
          <div>
            <div className="flex items-center justify-between border-b pb-4 mb-4">
              <div className="bg-black rounded-lg p-2"><Logo size="print" /></div>
              <div className="text-right">
                <div className="text-xs text-gray-400 uppercase">Payslip</div>
                <div className="text-sm font-bold text-gray-800">{fmtMonth(payslipModal.month)}</div>
              </div>
            </div>
            <div className="text-sm mb-4">
              <div className="font-bold text-gray-800 text-base">{payslipModal.employeeName}</div>
              <div className="text-gray-400 text-xs">{payslipModal.branchId.split('-').slice(1).join(' ')}</div>
            </div>
            <div className="grid grid-cols-2 gap-1 text-sm mb-4">
              {[['Basic', payslipModal.basic], ['HRA', payslipModal.hra], ['Other Allowances', payslipModal.otherAllowances], ['Incentive', payslipModal.incentive]].map(([k, v]) => (
                <div key={String(k)} className="flex justify-between py-1 border-b border-gray-50"><span className="text-gray-500">{k}</span><span className="tabnum">{inr(Number(v))}</span></div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-1 text-sm mb-4">
              {[['PF', payslipModal.pf], ['ESI', payslipModal.esi], ['TDS', payslipModal.tds]].map(([k, v]) => (
                <div key={String(k)} className="flex justify-between py-1 border-b border-gray-50"><span className="text-red-400">{k}</span><span className="tabnum text-red-500">-{inr(Number(v))}</span></div>
              ))}
            </div>
            <div className="flex justify-between font-bold text-base border-t pt-3">
              <span>Net Pay</span><span className="tabnum text-emerald-600">{inr(payslipModal.netPay)}</span>
            </div>
            <div className="mt-4 flex justify-between items-center">
              <StatusChip status={payslipModal.status} />
              <button onClick={() => toast('Print — Demo only', 'info')} className="flex items-center gap-1 text-sm text-gray-400 hover:text-gray-700"><Printer size={14} /> Print</button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}


