'use client'

export interface TableLegendItem {
  code: string
  color: string
  description: string
}

export interface DataTableColumn {
  label: string
}

export interface DataTableRow {
  label: string
  cells: string[]
}

export interface DataTablePayload {
  type: 'data-table'
  title?: string
  rowHeaderLabel?: string
  columns: DataTableColumn[]
  rows: DataTableRow[]
  legends: TableLegendItem[]
}

export function parseDataTableData(raw?: string | null): DataTablePayload | null {
  if (!raw || typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed.startsWith('{')) return null
  try {
    const parsed = JSON.parse(trimmed)
    if (
      parsed &&
      parsed.type === 'data-table' &&
      Array.isArray(parsed.columns) &&
      Array.isArray(parsed.rows)
    ) {
      return parsed as DataTablePayload
    }
  } catch {
    return null
  }
  return null
}

function getContrastText(hex: string): string {
  const clean = hex.replace('#', '')
  if (clean.length !== 6) return '#0f172a'
  const r = parseInt(clean.substring(0, 2), 16)
  const g = parseInt(clean.substring(2, 4), 16)
  const b = parseInt(clean.substring(4, 6), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.6 ? '#0f172a' : '#ffffff'
}

interface DataTableViewProps {
  data: DataTablePayload
  compact?: boolean
}

export default function DataTableView({ data, compact = false }: DataTableViewProps) {
  const columns = data.columns || []
  const rows = data.rows || []
  const legends = data.legends || []

  if (columns.length === 0 || rows.length === 0) {
    return (
      <div className="w-full py-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
        Tambahkan minimal 1 kolom dan 1 baris untuk melihat pratinjau tabel.
      </div>
    )
  }

  const findLegendColor = (cellValue: string) => {
    const normalized = (cellValue || '').trim().toUpperCase()
    if (!normalized) return null
    const match = legends.find((l) => l.code.trim().toUpperCase() === normalized)
    return match ? match.color : null
  }

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 p-4 shadow-xs space-y-4">
      {data.title && (
        <h4 className="text-center text-xs sm:text-sm font-extrabold text-slate-800 uppercase tracking-wide">
          {data.title}
        </h4>
      )}

      <div className="w-full overflow-x-auto rounded-lg border border-slate-300">
        <table className="w-full border-collapse text-center whitespace-nowrap">
          <thead>
            <tr className="bg-[#a89bc4] text-slate-900">
              <th
                className={`border border-slate-400 px-3 ${compact ? 'py-1.5 text-[10px]' : 'py-2 text-xs'} font-extrabold uppercase text-left bg-[#a89bc4]`}
              >
                {data.rowHeaderLabel}
              </th>
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  className={`border border-slate-400 px-2.5 ${compact ? 'py-1.5 text-[10px]' : 'py-2 text-xs'} font-extrabold uppercase`}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rIdx) => {
              const firstCellBg = findLegendColor(row.label)
              return (
              <tr key={rIdx} className="bg-white">
                <td
                  style={
                    firstCellBg
                      ? { backgroundColor: firstCellBg, color: getContrastText(firstCellBg) }
                      : undefined
                  }
                  className={`border border-slate-400 px-3 ${compact ? 'py-1 text-[10px]' : 'py-1.5 text-xs'} font-bold text-slate-800 text-left ${firstCellBg ? '' : 'bg-white'}`}
                >
                  {row.label}
                </td>
                {columns.map((_, cIdx) => {
                  const val = row.cells[cIdx] ?? ''
                  const bgColor = findLegendColor(val)
                  return (
                    <td
                      key={cIdx}
                      style={
                        bgColor
                          ? { backgroundColor: bgColor, color: getContrastText(bgColor) }
                          : undefined
                      }
                      className={`border border-slate-400 px-2.5 ${compact ? 'py-1 text-[10px]' : 'py-1.5 text-xs'} font-bold`}
                    >
                      {val}
                    </td>
                  )
                })}
              </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {legends.length > 0 && (
        <div className="space-y-1.5">
          <p className="text-[10px] font-extrabold text-slate-700 uppercase tracking-wider">
            KETERANGAN:
          </p>
          <div className="w-full max-w-xl overflow-x-auto rounded border border-slate-300">
            <table className="w-full border-collapse text-left">
              <tbody>
                {legends.map((item, idx) => (
                  <tr key={idx}>
                    <td
                      style={{
                        backgroundColor: item.color || '#e2e8f0',
                        color: getContrastText(item.color || '#e2e8f0'),
                      }}
                      className="border border-slate-400 px-3 py-1 text-[10px] font-extrabold uppercase text-center w-24"
                    >
                      {item.code}
                    </td>
                    <td className="border border-slate-400 px-3 py-1 text-[10px] font-semibold text-slate-700 bg-white">
                      {item.description}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

