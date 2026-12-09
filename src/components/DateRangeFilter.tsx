import { useState, useRef, useEffect } from 'react'
import { Calendar } from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import { DATE_RANGE_OPTIONS } from '@/utils/dateRange'

export default function DateRangeFilter() {
  const { dateRangeOption, customDateRange, setDateRange } = useAppStore()
  const [showCustom, setShowCustom] = useState(false)
  const [customFrom, setCustomFrom] = useState(customDateRange.from)
  const [customTo, setCustomTo] = useState(customDateRange.to)
  const ref = useRef<HTMLDivElement>(null)

  // Close on outside click
  useEffect(() => {
    if (!showCustom) return
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setShowCustom(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [showCustom])

  const handleOption = (opt: string) => {
    if (opt === 'Custom') setShowCustom(true)
    else { setShowCustom(false); setDateRange(opt) }
  }

  const applyCustom = () => {
    setDateRange('Custom', { from: customFrom, to: customTo })
    setShowCustom(false)
  }

  return (
    <div ref={ref} className="relative">
      {/* Button strip */}
      <div className="flex items-center gap-1.5 flex-wrap">
        <Calendar size={14} className="text-gray-400 flex-shrink-0" />
        {DATE_RANGE_OPTIONS.map(opt => (
          <button
            key={opt}
            onClick={() => handleOption(opt)}
            className={`px-2.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
              dateRangeOption === opt
                ? 'bg-blue-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>

      {/* Custom date picker — clamp to viewport on mobile */}
      {showCustom && (
        <div className="absolute z-30 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl p-4
          right-0 w-[calc(100vw-2rem)] max-w-xs sm:max-w-sm sm:w-auto">
          <div className="flex flex-col gap-3">
            <div>
              <label className="text-xs text-gray-500 block mb-1">From</label>
              <input
                type="date"
                value={customFrom}
                onChange={e => setCustomFrom(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500 block mb-1">To</label>
              <input
                type="date"
                value={customTo}
                onChange={e => setCustomTo(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200"
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowCustom(false)}
                className="flex-1 px-3 py-2 text-sm border border-gray-200 rounded-lg hover:bg-gray-50"
              >Cancel</button>
              <button
                onClick={applyCustom}
                className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700"
              >Apply</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
