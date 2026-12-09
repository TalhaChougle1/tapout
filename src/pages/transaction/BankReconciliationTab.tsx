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
  const reconciledCount   = stmts.filter(s =>  s.matched).length
  const unreconciledCount = stmts.filter(s => !s.matched).length
  const totalCredit = stmts.filter(s => s.type === 'Credit').reduce((sum, s) => sum + s.amount, 0)
  const totalDebit  = stmts.filter(s => s.type === 'Debit' ).reduce((sum, s) => sum + s.amount, 0)
  const difference  = totalCredit - totalDebit

  const bookEntries = [
    ...inflows .map(x => ({ id: x.id, label: x.description, amount: x.amount, type: 'Credit' as const, date: x.date })),
    ...outflows.map(x => ({ id: x.id, label: x.description, amount: x.amount, type: 'Debit'  as const, date: x.date })),
  ]

  const autoMatch = (stmt: BankStatement) => {
    const match = bookEntries.find(b => b.type === stmt.type && Math.abs(b.amount - stmt.amount) < 100)
    if (match) { matchBankStatement(stmt.id, match.id); toast(`Auto-matched: ${stmt.description}`) }
    else toast('No auto-match found', 'info')
  }

  return (
    <div>
      {/* Bank selector */}
      <div className="mb-4 flex items-center gap-3 flex-wrap">
        <label className="text-sm font-medium text-gray-600">Bank Account</label>
        <select value={selectedBankId} onChange={e => setSelectedBankId(e.target.value)}
          className="border border-[var(--color-border)] rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30">
          {bankAccounts.map(b => <option key={b.id} value={b.id}>{b.bankName} •••{b.accountNo.slice(-4)}</option>)}
        </select>
      </div>

      {/* KPI summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        <div className="card p-4 "><div className="text-xs text-gray-400">Credits</div><div className="text-lg font-bold tabnum text-emerald-600">{inr(totalCredit)}</div></div>
        <div className="card p-4 "><div className="text-xs text-gray-400">Debits</div><div className="text-lg font-bold tabnum text-red-600">{inr(totalDebit)}</div></div>
        <div className="card p-4 "><div className="text-xs text-gray-400">Reconciled</div><div className="text-lg font-bold tabnum text-blue-600">{reconciledCount}</div></div>
        <div className="card p-4 "><div className="text-xs text-gray-400">Unreconciled</div><div className="text-lg font-bold tabnum text-orange-500">{unreconciledCount}</div></div>
      </div>

      {difference !== 0 && (
        <div className="mb-4 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-sm text-amber-700">
          Difference: {inr(Math.abs(difference))} — {difference > 0 ? 'Credits exceed debits' : 'Debits exceed credits'}
        </div>
      )}

      {/* Mobile cards */}
      <div className="md:hidden flex flex-col gap-2">
        {stmts.length === 0 ? (
          <div className="text-center text-[var(--color-muted)] text-sm py-8">No entries for this account.</div>
        ) : stmts.map(stmt => (
          <div key={stmt.id} className={`card border px-4 py-3  ${!stmt.matched ? 'border-amber-200' : 'border-[var(--color-border)]'}`}>
            <div className="flex items-start justify-between gap-2 mb-2">
              <div>
                <div className="font-semibold text-[var(--color-text)] text-sm">{stmt.description}</div>
                <div className="text-xs text-gray-400">{fmtDate(stmt.date)}</div>
              </div>
              <div className="flex flex-col items-end gap-1">
                <StatusChip status={stmt.type} />
                <StatusChip status={stmt.matched ? 'Matched' : 'Unmatched'} />
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div className={`font-bold tabnum text-sm ${stmt.type === 'Credit' ? 'text-emerald-600' : 'text-red-600'}`}>{inr(stmt.amount)}</div>
              {!stmt.matched ? (
                <div className="flex gap-2">
                  <button onClick={() => autoMatch(stmt)}
                    className="text-xs font-semibold text-blue-600 border border-blue-200 px-2 py-1 rounded-lg hover:bg-blue-50">Auto-match</button>
                  <button onClick={() => { markReconciled(stmt.id); toast('Reconciled') }}
                    className="text-xs font-semibold text-emerald-600 border border-emerald-200 px-2 py-1 rounded-lg hover:bg-emerald-50">Reconcile</button>
                </div>
              ) : (
                <button onClick={() => { unmatchBankStatement(stmt.id); toast('Unmatched', 'info') }}
                  className="text-xs text-[var(--color-muted)] hover:text-red-500 underline">Unmatch</button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Desktop table — overflow-x-auto correctly wraps the table */}
      <div className="hidden md:block card ">
        <div className="overflow-x-auto rounded-2xl">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="bg-[var(--color-page-bg)] border-b">
                <th className="px-4 py-3 text-left font-semibold text-[var(--color-text-2)] whitespace-nowrap">Date</th>
                <th className="px-4 py-3 text-left font-semibold text-gray-600">Description</th>
                <th className="px-4 py-3 text-left font-semibold text-[var(--color-text-2)] whitespace-nowrap">Type</th>
                <th className="px-4 py-3 text-right font-semibold text-[var(--color-text-2)] whitespace-nowrap">Amount</th>
                <th className="px-4 py-3 text-left font-semibold text-[var(--color-text-2)] whitespace-nowrap">Status</th>
                <th className="px-4 py-3 text-left font-semibold text-[var(--color-text-2)] whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody>
              {stmts.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No entries for this account.</td></tr>
              )}
              {stmts.map(stmt => (
                <tr key={stmt.id} className={`border-b border-gray-50 ${!stmt.matched ? 'bg-amber-50/30' : ''}`}>
                  <td className="px-4 py-3 whitespace-nowrap">{fmtDate(stmt.date)}</td>
                  <td className="px-4 py-3">{stmt.description}</td>
                  <td className="px-4 py-3"><StatusChip status={stmt.type} /></td>
                  <td className={`px-4 py-3 text-right tabnum font-semibold ${stmt.type === 'Credit' ? 'text-emerald-600' : 'text-red-600'}`}>{inr(stmt.amount)}</td>
                  <td className="px-4 py-3"><StatusChip status={stmt.matched ? 'Matched' : 'Unmatched'} /></td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {!stmt.matched ? (
                      <div className="flex gap-2">
                        <button onClick={() => autoMatch(stmt)} className="text-xs font-semibold text-blue-600 hover:underline">Auto-match</button>
                        <button onClick={() => { markReconciled(stmt.id); toast('Reconciled') }} className="text-xs font-semibold text-emerald-600 hover:underline">Reconcile</button>
                      </div>
                    ) : (
                      <button onClick={() => { unmatchBankStatement(stmt.id); toast('Unmatched', 'info') }} className="text-xs text-[var(--color-muted)] hover:text-red-500">Unmatch</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}


