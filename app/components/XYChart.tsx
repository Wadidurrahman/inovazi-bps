'use client'
import { useState } from 'react'

export interface XYPoint {
  x: string
  y: number
}

export interface XYChartData {
  type: 'xy-chart'
  title?: string
  xLabel?: string
  yLabel?: string
  chartType?: 'line' | 'bar'
  points: XYPoint[]
}

export function parseXYChartData(raw?: string | null): XYChartData | null {
  if (!raw || typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!trimmed.startsWith('{')) return null
  try {
    const parsed = JSON.parse(trimmed)
    if (parsed && parsed.type === 'xy-chart' && Array.isArray(parsed.points)) {
      return parsed as XYChartData
    }
  } catch {
    return null
  }
  return null
}

interface XYChartProps {
  data: XYChartData
  compact?: boolean
}

const BAR_PALETTE = [
  { top: '#0B5E90', bottom: '#084870', text: '#0B5E90' }, // Biru BPS
  { top: '#F26522', bottom: '#d95314', text: '#d95314' }, // Oranye BPS
  { top: '#10b981', bottom: '#059669', text: '#059669' }, // Emerald
  { top: '#6366f1', bottom: '#4f46e5', text: '#4f46e5' }, // Indigo
  { top: '#f59e0b', bottom: '#d97706', text: '#d97706' }, // Amber
  { top: '#06b6d4', bottom: '#0891b2', text: '#0891b2' }, // Cyan
  { top: '#f43f5e', bottom: '#e11d48', text: '#e11d48' }, // Rose
  { top: '#8b5cf6', bottom: '#7c3aed', text: '#7c3aed' }, // Violet
]

export default function XYChart({ data, compact = false }: XYChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

  const points = (data.points || []).filter(
    (p) => p.x !== '' && p.y !== undefined && !Number.isNaN(Number(p.y))
  )

  if (points.length === 0) {
    return (
      <div className="w-full py-8 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
        Belum ada titik data (X, Y) untuk ditampilkan.
      </div>
    )
  }

  const width = 640
  const height = compact ? 220 : 280
  const padLeft = 56
  const padRight = 24
  const padTop = 24
  const padBottom = data.xLabel ? 52 : 38

  const plotW = width - padLeft - padRight
  const plotH = height - padTop - padBottom

  const yValues = points.map((p) => Number(p.y))
  const rawMin = Math.min(...yValues, 0)
  const rawMax = Math.max(...yValues)
  const yMin = rawMin < 0 ? rawMin : 0
  const yMax = rawMax <= yMin ? yMin + 10 : rawMax * 1.12
  const yRange = yMax - yMin

  const ticks = 4
  const yTicks = Array.from({ length: ticks + 1 }, (_, i) => {
    const val = yMin + (yRange * i) / ticks
    return {
      val,
      label: Number.isInteger(val) ? val.toString() : val.toFixed(1),
      y: padTop + plotH - (plotH * i) / ticks,
    }
  })

  const getX = (idx: number) => {
    const slot = plotW / points.length
    return padLeft + slot * idx + slot / 2
  }

  const getY = (val: number) => {
    return padTop + plotH - ((val - yMin) / yRange) * plotH
  }

  const coords = points.map((p, idx) => ({
    ...p,
    yVal: Number(p.y),
    cx: getX(idx),
    cy: getY(Number(p.y)),
  }))

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.cx.toFixed(1)} ${c.cy.toFixed(1)}`)
    .join(' ')

  const zeroY = getY(Math.max(0, yMin))
  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].cx.toFixed(1)} ${zeroY.toFixed(1)} L ${coords[0].cx.toFixed(1)} ${zeroY.toFixed(1)} Z`
      : ''

  const barWidth = Math.min(42, Math.max(14, (plotW / points.length) * 0.55))

  return (
    <div className="w-full bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
      {(data.title || data.yLabel) && (
        <div className="flex items-center justify-between mb-2 px-1">
          <h4 className="text-xs sm:text-sm font-extrabold text-[#0B5E90] tracking-tight">
            {data.title || 'Grafik Kinerja'}
          </h4>
          {data.yLabel && (
            <span className="text-[10px] font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
              Y: {data.yLabel}
            </span>
          )}
        </div>
      )}

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-auto min-w-[360px] select-none"
          role="img"
          aria-label={data.title || 'Grafik X Y'}
        >
          <defs>
            {BAR_PALETTE.map((color, i) => (
              <linearGradient key={i} id={`xyBarGrad-${i}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color.top} />
                <stop offset="100%" stopColor={color.bottom} />
              </linearGradient>
            ))}
          </defs>

          {/* Horizontal Gridlines & Y Labels */}
          {yTicks.map((t, i) => (
            <g key={i}>
              <line
                x1={padLeft}
                y1={t.y}
                x2={width - padRight}
                y2={t.y}
                stroke="#e2e8f0"
                strokeDasharray={i === 0 ? undefined : '4 4'}
                strokeWidth={1}
              />
              <text
                x={padLeft - 8}
                y={t.y + 3.5}
                textAnchor="end"
                className="fill-slate-400 text-[10px] font-medium"
              >
                {t.label}
              </text>
            </g>
          ))}

          {/* Y Axis Line */}
          <line
            x1={padLeft}
            y1={padTop}
            x2={padLeft}
            y2={padTop + plotH}
            stroke="#cbd5e1"
            strokeWidth={1}
          />

          {/* Bar Chart */}
          {coords.map((c, idx) => {
            const barH = Math.max(2, zeroY - c.cy)
            const isHover = hoveredIdx === idx
            const paletteIdx = idx % BAR_PALETTE.length
            const palette = BAR_PALETTE[paletteIdx]
            return (
              <g
                key={idx}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                className="cursor-pointer"
              >
                <rect
                  x={c.cx - barWidth / 2}
                  y={c.cy}
                  width={barWidth}
                  height={barH}
                  rx={4}
                  fill={`url(#xyBarGrad-${paletteIdx})`}
                  opacity={hoveredIdx !== null && !isHover ? 0.55 : 1}
                  className="transition-opacity duration-150"
                />
                <text
                  x={c.cx}
                  y={c.cy - 6}
                  textAnchor="middle"
                  style={{ fill: isHover ? palette.text : '#475569' }}
                  className="text-[10px] font-bold transition-colors duration-150"
                >
                  {c.yVal}
                </text>
              </g>
            )
          })}

          {/* X Axis Labels */}
          {coords.map((c, idx) => (
            <text
              key={idx}
              x={c.cx}
              y={padTop + plotH + 16}
              textAnchor="middle"
              className="fill-slate-600 text-[10px] font-semibold"
            >
              {c.x.length > 10 ? `${c.x.slice(0, 9)}…` : c.x}
            </text>
          ))}

          {/* X Axis Title */}
          {data.xLabel && (
            <text
              x={padLeft + plotW / 2}
              y={height - 8}
              textAnchor="middle"
              className="fill-slate-400 text-[10px] font-bold uppercase tracking-wider"
            >
              {data.xLabel}
            </text>
          )}
        </svg>
      </div>
    </div>
  )
}
