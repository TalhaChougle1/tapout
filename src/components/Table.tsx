import { useState, useMemo, ReactNode } from 'react'
import { ChevronUp, ChevronDown, Search, Download } from 'lucide-react'
import { exportCsv } from '@/utils/csv'

export interface Column<T> {
  key: string
  header: string
  render?: (row: T) => ReactNode
  sortable?: boolean
  csvValue?: (row: T) => string
  /** Mark a column as the "primary" label shown in the mobile card header */
  primary?: boolean
  /** Hide this column in the mobile card view (useful for action columns — they're always shown) */
  hideOnMobile?: boolean
}

interface TableProps<T> {
  data: T[]
  columns: Column<T>[]
  pageSize?: number
  csvFilename?: string
  emptyMessage?: string
  searchKeys?: string[]
}

function cellValue<T>(row: T, col: Column<T>): ReactNode {
  if (col.render) return col.render(row)
  return String(((row as unknown) as Record<string, unknown>)[col.key] ?? '')
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export default function DataTable<T = any>({
  data,
  columns,
  pageSize = 10,
  csvFilename,
  emptyMessage = 'No data found.',
  searchKeys = [],
}: TableProps<T>) {
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page, setPage] = useState(1)

  const filtered = useMemo(() => {
    if (!search) return data
    const q = search.toLowerCase()
    return data.filter(row =>
      searchKeys.some(k => String((row as Record<string, unknown>)[k] ?? '').toLowerCase().includes(q)) ||
      Object.values(row as Record<string, unknown>).some(v => String(v).toLowerCase().includes(q))
    )
  }, [data, search, searchKeys])

  const sorted = useMemo(() => {
    if (!sortKey) return filtered
    return [...filtered].sort((a, b) => {
      const av = (a as Record<string, unknown>)[sortKey] ?? ''
      const bv = (b as Record<string, unknown>)[sortKey] ?? ''
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true })
      return sortDir === 'asc' ? cmp : -cmp
    })
  }, [filtered, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const pageData = sorted.slice((page - 1) * pageSize, page * pageSize)

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
    setPage(1)
  }

  const handleExport = () => {
    if (!csvFilename) return
    const rows = sorted.map(row => {
      const obj: Record<string, string> = {}
      columns.forEach(c => {
        const v = c.csvValue ? c.csvValue(row) : String(((row as unknown) as Record<string, unknown>)[c.key] ?? '')
        obj[c.header] = v
      })
      return obj
    })
    exportCsv(csvFilename, rows)
  }

  // Split columns for mobile card view
  const primaryCol = columns.find(c => c.primary) ?? columns[0]
  const actionCol = columns.find(c => c.key === '_actions')
  const dataColsMobile = columns.filter(c => c.key !== '_actions' && !c.primary && !c.hideOnMobile)

  return (
    <div className="flex flex-col gap-3">
      {/* Toolbar */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-0">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search..."
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
          />
        </div>
        {csvFilename && (
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors whitespace-nowrap"
          >
            <Download size={14} /> CSV
          </button>
        )}
        <span className="text-xs text-gray-400 whitespace-nowrap">{sorted.length} row{sorted.length !== 1 ? 's' : ''}</span>
      </div>

      {/* ── Desktop table (md+) ── */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-gray-100">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-100">
              {columns.map(col => (
                <th
                  key={col.key}
                  className={`px-4 py-3 text-left font-semibold text-gray-600 whitespace-nowrap select-none ${col.sortable !== false && col.key !== '_actions' ? 'cursor-pointer hover:text-gray-900' : ''}`}
                  onClick={() => col.sortable !== false && col.key !== '_actions' && toggleSort(col.key)}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.header}
                    {col.sortable !== false && col.key !== '_actions' && sortKey === col.key && (
                      sortDir === 'asc' ? <ChevronUp size={13} /> : <ChevronDown size={13} />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-gray-400 text-sm">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              pageData.map((row, i) => (
                <tr key={i} className="border-b border-gray-50 hover:bg-blue-50/30 transition-colors">
                  {columns.map(col => (
                    <td key={col.key} className="px-4 py-3 text-gray-700">
                      {cellValue(row, col)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── Mobile card list (< md) ── */}
      <div className="md:hidden flex flex-col gap-2">
        {pageData.length === 0 ? (
          <div className="text-center text-gray-400 text-sm py-8">{emptyMessage}</div>
        ) : (
          pageData.map((row, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-100 px-4 py-3 shadow-sm">
              {/* Primary label row */}
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="font-semibold text-gray-800 text-sm leading-snug">
                  {cellValue(row, primaryCol)}
                </div>
                {actionCol && (
                  <div className="flex-shrink-0">{cellValue(row, actionCol)}</div>
                )}
              </div>
              {/* Rest of fields as label/value pairs */}
              <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                {dataColsMobile.map(col => (
                  <div key={col.key} className="min-w-0">
                    <div className="text-xs text-gray-400 leading-tight">{col.header}</div>
                    <div className="text-xs text-gray-700 leading-tight truncate">{cellValue(row, col)}</div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400">Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            <button
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 min-h-[36px]"
            >Prev</button>
            <button
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-3 py-1.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40 min-h-[36px]"
            >Next</button>
          </div>
        </div>
      )}
    </div>
  )
}
