import { useState } from 'react'
import { Calendar } from 'lucide-react'
import { useAppStore } from '@/store/appStore'
import { DATE_RANGE_OPTIONS } from '@/utils/dateRange'

export default function DateRangeFilter() {
  const { dateRangeOption, customDateRange, setDateRange } = useAppStore()
  const [showCustom, setShowCustom] = useState(false)
  const [customFrom, setCustomFrom] = useState(customDateRange.from)
  const [customTo, setCustomTo] = useState(customDateRange.to)

  const handleOption = (opt: string) => {
    if (opt === 'Custom') setShowCustom(true)
    else { setShowCustom(false); setDateRange(opt) }
  }

  const applyCustom = () => {
    setDateRange('Custom', { from: customFrom, to: customTo })
    setShowCustom(false)
  }

  return (
    <div className="relative flex items-center gap-2">
      <Calendar size={15} className="text-gray-400" />
      <div className="flex gap-1 flex-wrap">
        {DATE_RANGE_OPTIONS.map(opt => (
          <button
            key={opt}
            onClick={() => handleOption(opt)}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors ${
              dateRangeOption === opt
                ? 'bg-blue-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
      {showCustom && (
        <div className="absolute right-0 top-full mt-1 z-30 bg-white border border-gray-200 rounded-xl shadow-xl p-4 flex items-end gap-3 min-w-72">
          <div>
            <label className="text-xs text-gray-500 block mb-1">From</label>
            <input type="date" value={customFrom} onChange={e => setCustomFrom(e.target.value)}
              className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
          </div>
          <div>
            <label className="text-xs text-gray-500 block mb-1">To</label>
            <input type="date" value={customTo} onChange={e => setCustomTo(e.target.value)}
              className="border border-gray-200 rounded-lg px-2 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
          </div>
          <button onClick={applyCustom}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700">
            Apply
          </button>
        </div>
      )}
    </div>
  )
}
