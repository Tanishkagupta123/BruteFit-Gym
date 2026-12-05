import { ChevronLeft, ChevronRight, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { paginateList } from '../../utils/formatters'
import { EmptyState } from '../common/StateViews'

export default function BruteTable({
  columns = [],
  rows = [],
  searchPlaceholder = 'Search records...',
  searchKeys = [],
  pageSize = 6,
  filterOptions = [],
  filterKey = 'status',
  emptyTitle,
}) {
  const [query, setQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState('ALL')
  const [page, setPage] = useState(1)

  const filteredRows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return rows.filter((row) => {
      const matchesFilter =
        activeFilter === 'ALL' ||
        String(row[filterKey] || '').toLowerCase() === activeFilter.toLowerCase()
      const matchesSearch =
        !q ||
        (searchKeys.length ? searchKeys : Object.keys(row)).some((key) =>
          String(row[key] ?? '')
            .toLowerCase()
            .includes(q),
        )
      return matchesFilter && matchesSearch
    })
  }, [rows, query, activeFilter, filterKey, searchKeys])

  const paginated = useMemo(
    () => paginateList(filteredRows, page, pageSize),
    [filteredRows, page, pageSize],
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[240px] flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#050505]" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setPage(1)
            }}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full border-[3px] border-[#050505] bg-[#FFFFFF] py-2 pl-9 pr-3 text-sm font-medium text-[#050505] placeholder:text-[#292929]/60 focus:outline-none focus:shadow-[3px_3px_0_#B6FF00]"
          />
        </div>

        {filterOptions.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {['ALL', ...filterOptions].map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => {
                  setActiveFilter(opt)
                  setPage(1)
                }}
                className={`border-2 border-[#050505] px-3 py-1.5 font-condensed text-xs font-bold uppercase tracking-wider ${
                  activeFilter === opt
                    ? 'bg-[#B6FF00] text-[#050505]'
                    : 'bg-[#FFFFFF] text-[#050505] hover:bg-[#D6D6D2]'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>

      {paginated.data.length === 0 ? (
        <EmptyState
          title={emptyTitle || 'NO MATCHING RECORDS'}
          actionLabel={query || activeFilter !== 'ALL' ? 'RESET FILTERS' : undefined}
          onAction={() => {
            setQuery('')
            setActiveFilter('ALL')
            setPage(1)
          }}
        />
      ) : (
        <div className="overflow-x-auto border-4 border-[#050505] bg-[#FFFFFF] shadow-[5px_5px_0_#050505]">
          <table className="w-full border-collapse text-left text-sm text-[#050505]">
            <thead>
              <tr className="border-b-4 border-[#050505] bg-[#050505] text-[#FFFFFF]">
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className="px-4 py-3 font-condensed text-xs font-bold uppercase tracking-wider"
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y-2 divide-[#D6D6D2]">
              {paginated.data.map((row, idx) => (
                <tr key={row.id || idx} className="hover:bg-[#E7E7E4]">
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 align-middle">
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {paginated.totalPages > 1 && (
        <div className="flex items-center justify-between border-2 border-[#050505] bg-[#E7E7E4] px-4 py-2 text-xs font-condensed font-bold uppercase text-[#050505]">
          <span>
            PAGE {paginated.page} OF {paginated.totalPages} ({paginated.totalItems} ITEMS)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={paginated.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="border-2 border-[#050505] bg-[#FFFFFF] p-1 disabled:opacity-40 hover:bg-[#B6FF00]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={paginated.page >= paginated.totalPages}
              onClick={() => setPage((p) => Math.min(paginated.totalPages, p + 1))}
              className="border-2 border-[#050505] bg-[#FFFFFF] p-1 disabled:opacity-40 hover:bg-[#B6FF00]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
