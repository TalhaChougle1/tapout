interface StatusChipProps { status: string }

const map: Record<string, string> = {
  Paid:        'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800',
  Partial:     'bg-amber-50   text-amber-700   border-amber-200   dark:bg-amber-950   dark:text-amber-300   dark:border-amber-800',
  Unpaid:      'bg-red-50     text-red-700     border-red-200     dark:bg-red-950     dark:text-red-300     dark:border-red-800',
  Active:      'bg-emerald-50 text-emerald-700 border-emerald-200',
  Inactive:    'bg-gray-100   text-[var(--color-muted)]    border-[var(--color-border)]',
  Overdue:     'bg-red-50     text-red-700     border-red-200',
  Approved:    'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending:     'bg-amber-50   text-amber-700   border-amber-200',
  Rejected:    'bg-red-50     text-red-700     border-red-200',
  Credit:      'bg-emerald-50 text-emerald-700 border-emerald-200',
  Debit:       'bg-red-50     text-red-700     border-red-200',
  Matched:     'bg-blue-50    text-blue-700    border-blue-200',
  Unmatched:   'bg-gray-100   text-[var(--color-muted)]    border-[var(--color-border)]',
}

export default function StatusChip({ status }: StatusChipProps) {
  const cls = map[status] ?? 'bg-gray-100 text-[var(--color-text-2)] border-[var(--color-border)]'
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${cls}`}>
      {status}
    </span>
  )
}

