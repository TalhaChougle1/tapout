interface StatusChipProps {
  status: string
}

const map: Record<string, string> = {
  Paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Partial: 'bg-amber-50 text-amber-700 border-amber-200',
  Unpaid: 'bg-red-50 text-red-700 border-red-200',
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Inactive: 'bg-gray-100 text-gray-500 border-gray-200',
  Overdue: 'bg-red-50 text-red-700 border-red-200',
  Approved: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
  Paid_salary: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Credit: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Debit: 'bg-red-50 text-red-700 border-red-200',
  Matched: 'bg-blue-50 text-blue-700 border-blue-200',
  Unmatched: 'bg-gray-100 text-gray-500 border-gray-200',
}

export default function StatusChip({ status }: StatusChipProps) {
  const cls = map[status] ?? 'bg-gray-100 text-gray-600 border-gray-200'
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${cls}`}>
      {status}
    </span>
  )
}
