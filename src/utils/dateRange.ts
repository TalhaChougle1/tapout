import {
  startOfMonth, endOfMonth, subMonths,
  startOfDay, endOfDay, format, parseISO, isWithinInterval
} from 'date-fns'
import type { DateRange } from '@/types'

export const DATE_RANGE_OPTIONS = [
  'This Month',
  'Last Month',
  'Last 3 Months',
  'FY 2026-27',
  'Custom',
] as const

export type DateRangeOption = typeof DATE_RANGE_OPTIONS[number]

export function resolveDateRange(option: DateRangeOption, custom?: { from: string; to: string }): DateRange {
  const now = new Date()
  const fmt = (d: Date) => format(d, 'yyyy-MM-dd')

  switch (option) {
    case 'This Month':
      return { from: fmt(startOfMonth(now)), to: fmt(endOfMonth(now)), label: 'This Month' }
    case 'Last Month': {
      const lm = subMonths(now, 1)
      return { from: fmt(startOfMonth(lm)), to: fmt(endOfMonth(lm)), label: 'Last Month' }
    }
    case 'Last 3 Months': {
      const s = subMonths(now, 3)
      return { from: fmt(startOfMonth(s)), to: fmt(endOfMonth(now)), label: 'Last 3 Months' }
    }
    case 'FY 2026-27':
      return { from: '2026-04-01', to: '2027-03-31', label: 'FY 2026-27' }
    case 'Custom':
      return {
        from: custom?.from ?? fmt(startOfMonth(now)),
        to: custom?.to ?? fmt(endOfMonth(now)),
        label: 'Custom',
      }
  }
}

export function inRange(dateStr: string, range: DateRange): boolean {
  try {
    const d = parseISO(dateStr)
    const s = startOfDay(parseISO(range.from))
    const e = endOfDay(parseISO(range.to))
    return isWithinInterval(d, { start: s, end: e })
  } catch {
    return false
  }
}
