import { useMemo } from 'react'

interface SparklineProps {
  data: number[]
  color?: string
  width?: number
  height?: number
  fill?: boolean
}

export default function Sparkline({
  data,
  color = '#00AEEF',
  width = 80,
  height = 32,
  fill = true,
}: SparklineProps) {
  const points = useMemo(() => {
    if (!data.length) return { line: '', area: '' }
    const min = Math.min(...data)
    const max = Math.max(...data)
    const range = max - min || 1
    const pad = 2
    const w = width - pad * 2
    const h = height - pad * 2

    const pts = data.map((v, i) => ({
      x: pad + (i / (data.length - 1 || 1)) * w,
      y: pad + h - ((v - min) / range) * h,
    }))

    const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
    const area = `${line} L${pts[pts.length - 1].x.toFixed(1)},${(height - pad).toFixed(1)} L${pts[0].x.toFixed(1)},${(height - pad).toFixed(1)} Z`

    return { line, area }
  }, [data, width, height])

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} fill="none" aria-hidden>
      {fill && (
        <path d={points.area} fill={color} fillOpacity={0.15} />
      )}
      <path d={points.line} stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
