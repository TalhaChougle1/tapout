import { inr } from './format'

// Recharts Tooltip formatter compatible with its strict ValueType
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const inrFormatter = (value: any) => inr(Number(value))

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const kFormatter = (value: any) => `₹${(Number(value) / 1000).toFixed(0)}k`
