import { useState, useMemo, ReactNode, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronUp, ChevronDown, Search, Download, ChevronRight } from 'lucide-react'
import { exportCsv } from '@/utils/csv'

export interface Column<T> {
  key: string
  header: string
  render?: (row: T, isEditing?: boolean, onChange?: (val: unknown) => void) => ReactNode
  sortable?: boolean
  csvValue?: (row: T) => string
  primary?: boolean
  hideOnMobile?: boolean
  editable?: boolean
  editType?: 'text' | 'number' | 'select' | 'date'
  editOptions?: string[]
  width?: string
}

interface TableProps<T> {
  data: T[]
  columns: Column<T>[]
  pageSize?: number
  csvFilename?: string
  emptyMessage?: string
  searchKeys?: string[]
  onRowEdit?: (row: T, key: string, value: unknown) => void
  bulkActions?: { label: string; action: (ids: string[]) => void; danger?: boolean }[]
  rowKey?: (row: T) => string
}

function cellVal<T>(row: T, col: Column<T>): ReactNode {
  if (col.render) return col.render(row)
  return String(((row as unknown) as Record<string, unknown>)[col.key] ?? '')
}

export default function DataTable<T = unknown>({
  data, columns, pageSize = 12, csvFilename, emptyMessage = 'No records found.',
  searchKeys = [], onRowEdit, bulkActions, rowKey,
}: TableProps<T>) {
  const [search,  setSearch]  = useState('')
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc')
  const [page,    setPage]    = useState(1)
  const [editRow, setEditRow] = useState<string | null>(null)
  const [editData, setEditData] = useState<Record<string, unknown>>({})
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [expanded, setExpanded] = useState<Set<string>>(new Set())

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
      return (sortDir === 'asc' ? 1 : -1) * String(av).localeCompare(String(bv), undefined, { numeric: true })
    })
  }, [filtered, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize))
  const pageData   = sorted.slice((page - 1) * pageSize, page * pageSize)

  const toggleSort = (key: string) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
    setPage(1)
  }

  const handleExport = () => {
    if (!csvFilename) return
    exportCsv(csvFilename, sorted.map(row => {
      const obj: Record<string, string> = {}
      columns.forEach(c => { obj[c.header] = c.csvValue ? c.csvValue(row) : String(((row as unknown) as Record<string, unknown>)[c.key] ?? '') })
      return obj
    }))
  }

  const getKey = (row: T) => rowKey ? rowKey(row) : String((row as Record<string, unknown>).id ?? JSON.stringify(row))

  const startEdit = (row: T) => {
    const k = getKey(row)
    setEditRow(k)
    setEditData({ ...(row as Record<string, unknown>) })
  }
  const commitEdit = (row: T) => {
    const original = row as Record<string, unknown>
    Object.entries(editData).forEach(([key, val]) => {
      if (original[key] !== val && onRowEdit) onRowEdit(row, key, val)
    })
    setEditRow(null)
  }

  const toggleSelect = (key: string) => {
    setSelected(s => { const n = new Set(s); n.has(key) ? n.delete(key) : n.add(key); return n })
  }
  const toggleAll = () => {
    setSelected(s => s.size === pageData.length ? new Set() : new Set(pageData.map(getKey)))
  }

  const primaryCol = columns.find(c => c.primary) ?? columns[0]
  const actionCol  = columns.find(c => c.key === '_actions')
  const dataColsMobile = columns.filter(c => c.key !== '_actions' && !c.primary && !c.hideOnMobile)

  const toggleExpand = (k: string) => setExpanded(s => { const n = new Set(s); n.has(k) ? n.delete(k) : n.add(k); return n })

  return (
    <div className="flex flex-col gap-3">
      {/* Toolbar */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="relative flex-1 min-w-0">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)]" />
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search…"
            className="w-full pl-9 pr-3 py-2 border border-[var(--color-border)] rounded-xl bg-[var(--color-surface)] text-sm
              focus:outline-none focus:ring-2 focus:ring-[var(--color-brand)]/30 focus:border-[var(--color-brand)]
              text-[var(--color-text)] placeholder:text-[var(--color-muted)]"
          />
        </div>
        {csvFilename && (
          <button onClick={handleExport}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[var(--color-text-2)]
              border border-[var(--color-border)] rounded-xl hover:bg-[var(--color-border)] transition-colors whitespace-nowrap">
            <Download size={13} /> Export
          </button>
        )}
        <span className="text-xs text-[var(--color-muted)] whitespace-nowrap">{sorted.length} row{sorted.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Bulk actions */}
      <AnimatePresence>
        {selected.size > 0 && bulkActions && (
          <motion.div
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
            className="flex items-center gap-2 px-3 py-2 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-xl text-sm"
          >
            <span className="font-semibold text-blue-700 dark:text-blue-300">{selected.size} selected</span>
            <span className="flex-1" />
            {bulkActions.map(ba => (
              <button key={ba.label} onClick={() => { ba.action([...selected]); setSelected(new Set()) }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors
                  ${ba.danger ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-white text-blue-700 border border-blue-200 hover:bg-blue-50'}`}>
                {ba.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Desktop table ── */}
      <div className="hidden md:block overflow-x-auto rounded-[var(--radius-md)] border border-[var(--color-border)]">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="bg-[var(--color-page-bg)] border-b border-[var(--color-border)]">
              {bulkActions && (
                <th className="px-4 py-3 w-10">
                  <input type="checkbox" checked={selected.size === pageData.length && pageData.length > 0}
                    onChange={toggleAll}
                    className="rounded w-4 h-4 cursor-pointer accent-[var(--color-brand)]" />
                </th>
              )}
              {columns.map(col => (
                <th key={col.key}
                  className={`px-4 py-3 text-left font-semibold text-[var(--color-muted)] whitespace-nowrap text-xs uppercase tracking-wide select-none
                    ${col.sortable !== false && col.key !== '_actions' ? 'cursor-pointer hover:text-[var(--color-text)]' : ''}`}
                  style={col.width ? { width: col.width } : {}}
                  onClick={() => col.sortable !== false && col.key !== '_actions' && toggleSort(col.key)}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.header}
                    {col.sortable !== false && col.key !== '_actions' && sortKey === col.key && (
                      sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />
                    )}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageData.length === 0 ? (
              <tr><td colSpan={columns.length + (bulkActions ? 1 : 0)}
                className="px-4 py-10 text-center text-[var(--color-muted)] text-sm">{emptyMessage}</td></tr>
            ) : pageData.map((row, i) => {
              const k = getKey(row)
              const isEditing = editRow === k
              return (
                <motion.tr
                  key={k}
                  className="border-b border-[var(--color-border)] hover:bg-[var(--color-page-bg)] transition-colors group"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.02 }}
                  onDoubleClick={() => onRowEdit && startEdit(row)}
                >
                  {bulkActions && (
                    <td className="px-4 py-3">
                      <input type="checkbox" checked={selected.has(k)} onChange={() => toggleSelect(k)}
                        className="rounded w-4 h-4 cursor-pointer accent-[var(--color-brand)]" />
                    </td>
                  )}
                  {columns.map(col => (
                    <td key={col.key} className="px-4 py-3 text-[var(--color-text)]">
                      {isEditing && col.editable && col.key !== '_actions' ? (
                        <input
                          type={col.editType === 'number' ? 'number' : 'text'}
                          value={String(editData[col.key] ?? '')}
                          onChange={e => setEditData(d => ({ ...d, [col.key]: col.editType === 'number' ? Number(e.target.value) : e.target.value }))}
                          className="w-full border border-[var(--color-brand)] rounded-lg px-2 py-1 text-sm focus:outline-none"
                          onKeyDown={e => { if (e.key === 'Enter') commitEdit(row); if (e.key === 'Escape') setEditRow(null) }}
                          autoFocus
                        />
                      ) : (
                        col.render ? col.render(row) : String(((row as unknown) as Record<string, unknown>)[col.key] ?? '')
                      )}
                    </td>
                  ))}
                  {isEditing && (
                    <td className="px-4 py-3 whitespace-nowrap">
                      <button onClick={() => commitEdit(row)} className="text-xs text-emerald-600 font-semibold mr-2">Save</button>
                      <button onClick={() => setEditRow(null)} className="text-xs text-[var(--color-muted)]">Cancel</button>
                    </td>
                  )}
                </motion.tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* ── Mobile card list ── */}
      <div className="md:hidden flex flex-col gap-2">
        {pageData.length === 0 ? (
          <div className="text-center text-[var(--color-muted)] text-sm py-8">{emptyMessage}</div>
        ) : pageData.map((row, i) => {
          const k = getKey(row)
          const isExp = expanded.has(k)
          return (
            <motion.div
              key={k}
              className="bg-[var(--color-surface)] rounded-[var(--radius-md)] border border-[var(--color-border)] px-4 py-3 shadow-[var(--shadow-card)]"
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
            >
              <div className="flex items-start justify-between gap-2 mb-1.5">
                <div className="font-semibold text-[var(--color-text)] text-sm leading-snug flex-1 min-w-0">
                  {cellVal(row, primaryCol)}
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  {actionCol && <div>{cellVal(row, actionCol)}</div>}
                  <button onClick={() => toggleExpand(k)}
                    className="p-1 text-[var(--color-muted)] hover:text-[var(--color-text)]">
                    <ChevronRight size={14} className={`transition-transform ${isExp ? 'rotate-90' : ''}`} />
                  </button>
                </div>
              </div>
              {/* Always visible key info */}
              <div className="grid grid-cols-2 gap-x-3 gap-y-1">
                {dataColsMobile.slice(0, isExp ? undefined : 3).map(col => (
                  <div key={col.key} className="min-w-0">
                    <div className="text-[10px] text-[var(--color-muted)] leading-tight">{col.header}</div>
                    <div className="text-xs text-[var(--color-text)] leading-tight truncate">{cellVal(row, col)}</div>
                  </div>
                ))}
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-xs text-[var(--color-muted)]">Page {page} of {totalPages}</span>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
              className="px-3 py-1.5 rounded-xl border border-[var(--color-border)] text-[var(--color-text-2)] hover:bg-[var(--color-border)] disabled:opacity-40 min-h-[36px] text-sm">
              Prev</button>
            <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="px-3 py-1.5 rounded-xl border border-[var(--color-border)] text-[var(--color-text-2)] hover:bg-[var(--color-border)] disabled:opacity-40 min-h-[36px] text-sm">
              Next</button>
          </div>
        </div>
      )}
    </div>
  )
}
