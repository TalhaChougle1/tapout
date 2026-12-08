import { useState } from 'react'
import { useAppStore, useFilteredData } from '@/store/appStore'
import { useToast } from '@/components/Toast'
import { inr, fmtDate } from '@/utils/format'
import StatusChip from '@/components/StatusChip'
import type { BankStatement, Inflow, Outflow } from '@/types'

export default function BankReconciliationTab() {
  const { bankAccounts, bankStatements, inflows, outflows } = useFilteredData()
  const { matchBankStatement, unmatchBankStatement, markReconciled } = useAppStore()
  const { toast } = useToast()
  const [selectedBankId, setSelectedBankId] = useState(bankAccounts[0]?.id ?? '')

  const stmts = bankStatements.filter(s => s.bankAccountId === selectedBankId)
  const reconciledCount = stmts.filter(s => s.matched).length
  const unreconciledCount = stmts.filter(s => !s.matched).length
  const totalCredit = stmts.filter(s => s.type === 'Credit').reduce((sum, s) => sum + s.amount, 0)
  const totalDebit = stmts.filter(s => s.type === 'Debit').reduce((sum, s) => sum + s.amount, 0)
  const difference = totalCredit - totalDebit

  const bookEntries = [
    ...inflows.map(x => ({ id: x.id, label: `Inflow: ${x.description}`, amount: x.amount, type: 'Credit' as const, date: x.date })),
    ...outflows.map(x => ({ id: x.id, label: `Outflow: ${x.description}`, amount: x.amount, type: 'Debit' as const, date: x.date })),
  ]

  const autoMatch = (stmt: BankStatement) => {
    const match = bookEntries.find(b => b.type === stmt.type && Math.abs(b.amount - stmt.amount) < 100)
    if (match) {
      matchBankStatement(stmt.id, match.id)
      toast(`Auto-matched: ${stmt.description}`)
    } else {
      toast('No auto-match found', 'info')
    }
  }

  return (
    <div>
      {/* Bank Account Selector */}
      <div className="mb-4 flex items-center gap-3">
        <label className="text-sm font-medium text-gray-600">Bank Account</label>
        <select value={selectedBankId} onChange={e => setSelectedBankId(e.target.value)}
          className="border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200">
          {bankAccounts.map(b => <option key={b.id} value={b.id}>{b.bankName} •••{b.accountNo.slice(-4)}</option>)}
        </select>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-white rounded-xl p-4 card-shadow"><div className="text-xs text-gray-400">Total Credits</div><div className="text-lg font-bold tabnum text-emerald-600">{inr(totalCredit)}</div></div>
        <div className="bg-white rounded-xl p-4 card-shadow"><div className="text-xs text-gray-400">Total Debits</div><div className="text-lg font-bold tabnum text-red-600">{inr(totalDebit)}</div></div>
        <div className="bg-white rounded-xl p-4 card-shadow"><div className="text-xs text-gray-400">Reconciled</div><div className="text-lg font-bold tabnum text-blue-600">{reconciledCount}</div></div>
        <div className="bg-white rounded-xl p-4 card-shadow"><div className="text-xs text-gray-400">Unreconciled</div><div className="text-lg font-bold tabnum text-orange-500">{unreconciledCount}</div></div>
      </div>

      {difference !== 0 && (
        <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-700">
          Difference: {inr(Math.abs(difference))} — {difference > 0 ? 'Credits exceed debits' : 'Debits exceed credits'}
        </div>
      )}

      <div className="bg-white rounded-2xl overflow-hidden card-shadow">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b">
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Date</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Description</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Type</th>
              <th className="px-4 py-3 text-right font-semibold text-gray-600">Amount</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Status</th>
              <th className="px-4 py-3 text-left font-semibold text-gray-600">Actions</th>
            </tr>
          </thead>
          <tbody>
            {stmts.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No bank statement entries for this account.</td></tr>
            )}
            {stmts.map(stmt => (
              <tr key={stmt.id} className={`border-b border-gray-50 ${!stmt.matched ? 'bg-amber-50/30' : ''}`}>
                <td className="px-4 py-3">{fmtDate(stmt.date)}</td>
                <td className="px-4 py-3">{stmt.description}</td>
                <td className="px-4 py-3"><StatusChip status={stmt.type} /></td>
                <td className={`px-4 py-3 text-right tabnum font-semibold ${stmt.type === 'Credit' ? 'text-emerald-600' : 'text-red-600'}`}>
                  {inr(stmt.amount)}
                </td>
                <td className="px-4 py-3">
                  <StatusChip status={stmt.matched ? 'Matched' : 'Unmatched'} />
                </td>
                <td className="px-4 py-3">
                  {!stmt.matched ? (
                    <div className="flex gap-2">
                      <button onClick={() => autoMatch(stmt)} className="text-xs font-semibold text-blue-600 hover:underline">Auto-match</button>
                      <button onClick={() => { markReconciled(stmt.id); toast('Marked as reconciled') }} className="text-xs font-semibold text-emerald-600 hover:underline">Reconcile</button>
                    </div>
                  ) : (
                    <button onClick={() => { unmatchBankStatement(stmt.id); toast('Unmatched', 'info') }} className="text-xs text-gray-400 hover:text-red-500">Unmatch</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

