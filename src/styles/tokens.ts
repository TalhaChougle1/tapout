// Design tokens — single source of truth
// These mirror the CSS variables set in index.css

export const COLORS = {
  brand:       '#00AEEF',
  brandDark:   '#1E6FB8',
  brandMid:    '#2F8FD6',
  brandLight:  '#6DB8F0',
  pageBg:      '#F3F6FB',
  surface:     '#FFFFFF',
  border:      '#E3EAF6',
  textPrimary: '#0F172A',
  textSecond:  '#475569',
  textMuted:   '#94A3B8',
  success:     '#10B981',
  danger:      '#EF4444',
  warning:     '#F59E0B',
  indigo:      '#6366F1',
  teal:        '#0D9488',
} as const

export const SHADOWS = {
  card:    '0 1px 3px rgba(30,111,184,0.07), 0 4px 16px rgba(30,111,184,0.05)',
  hover:   '0 4px 20px rgba(30,111,184,0.13), 0 8px 32px rgba(30,111,184,0.07)',
  modal:   '0 24px 48px rgba(15,23,42,0.18)',
} as const

export const RADIUS = {
  sm:  '12px',
  md:  '16px',
  lg:  '20px',
  xl:  '24px',
} as const

export const MOTION = {
  spring: { type: 'spring' as const, stiffness: 400, damping: 32 },
  springGentle: { type: 'spring' as const, stiffness: 260, damping: 28 },
  ease: { duration: 0.2, ease: [0.4, 0, 0.2, 1] as [number,number,number,number] },
  pageFade: { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -4 }, transition: { duration: 0.2 } },
  stagger: (i: number) => ({ initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { delay: i * 0.05, duration: 0.25 } }),
} as const
