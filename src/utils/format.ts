import { format, parseISO } from 'date-fns'

/** Format number as Indian Rupee with Indian grouping: ₹12,34,567 */
export function inr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

/** Format number with Indian grouping (no currency symbol) */
export function inrNum(amount: number): string {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(amount)
}

/** Format date as DD MMM YYYY */
export function fmtDate(dateStr: string): string {
  try {
    return format(parseISO(dateStr), 'dd MMM yyyy')
  } catch {
    return dateStr
  }
}

/** Format YYYY-MM as MMM YYYY */
export function fmtMonth(ym: string): string {
  try {
    return format(parseISO(ym + '-01'), 'MMM yyyy')
  } catch {
    return ym
  }
}

export function pct(value: number, total: number): string {
  if (total === 0) return '0%'
  return ((value / total) * 100).toFixed(1) + '%'
}

export function pctChange(current: number, previous: number): number {
  if (previous === 0) return 0
  return ((current - previous) / previous) * 100
}

export function formatPctChange(current: number, previous: number): string {
  const p = pctChange(current, previous)
  return (p >= 0 ? '+' : '') + p.toFixed(1) + '%'
}
