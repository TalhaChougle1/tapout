import { format, parseISO, formatDistanceToNow } from 'date-fns'
import { toZonedTime } from 'date-fns-tz'

const IST_TZ = 'Asia/Kolkata'

/** Format number as Indian Rupee: ₹12,34,567 */
export function inr(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount)
}

/** Format number with Indian grouping (no ₹ symbol) */
export function inrNum(amount: number): string {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(amount)
}

/** Format date as DD MMM YYYY */
export function fmtDate(dateStr: string): string {
  try { return format(parseISO(dateStr), 'dd MMM yyyy') } catch { return dateStr }
}

/** Format YYYY-MM as MMM YYYY */
export function fmtMonth(ym: string): string {
  try { return format(parseISO(ym + '-01'), 'MMM yyyy') } catch { return ym }
}

/**
 * Format an ISO UTC timestamp as IST with seconds:
 * "09 Dec 2026, 06:42:17 PM IST"
 */
export function fmtTimestamp(isoUtc: string): string {
  try {
    const ist = toZonedTime(parseISO(isoUtc), IST_TZ)
    return format(ist, 'dd MMM yyyy, hh:mm:ss aa') + ' IST'
  } catch { return isoUtc }
}

/** Short timestamp: "09 Dec, 06:42 PM IST" */
export function fmtTimestampShort(isoUtc: string): string {
  try {
    const ist = toZonedTime(parseISO(isoUtc), IST_TZ)
    return format(ist, 'dd MMM, hh:mm aa') + ' IST'
  } catch { return isoUtc }
}

/** Relative: "2 minutes ago" */
export function fmtRelative(isoUtc: string): string {
  try { return formatDistanceToNow(parseISO(isoUtc), { addSuffix: true }) } catch { return '' }
}

/** Current IST time as display string */
export function nowIST(): string {
  return fmtTimestamp(new Date().toISOString())
}

/** Greeting based on current IST hour */
export function greeting(name: string): string {
  const h = toZonedTime(new Date(), IST_TZ).getHours()
  const time = h < 12 ? 'morning' : h < 17 ? 'afternoon' : h < 21 ? 'evening' : 'night'
  return `Good ${time}, ${name}`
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
