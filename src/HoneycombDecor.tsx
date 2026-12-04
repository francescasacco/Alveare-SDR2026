import React from 'react'
import { cornerStyle, parseCorner } from './corners'
import { themeVar, type HoneycombDecorConfig } from './theme'

const hexPts = (cx: number, cy: number, r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (i * 60 - 30) * (Math.PI / 180)
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`
  }).join(' ')

interface Cell {
  cx: number
  cy: number
  row: number
  col: number
  index: number
}

const buildGrid = (R: number, rows: number, cols: number): Cell[] => {
  const W = R * Math.sqrt(3)
  const out: Cell[] = []
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < cols; col++)
      out.push({
        cx: W / 2 + col * W + (row % 2 === 1 ? W / 2 : 0),
        cy: R + row * R * 1.5,
        row,
        col,
        index: out.length,
      })
  return out
}

const FILL_PATTERNS: Record<HoneycombDecorConfig['fill'], (c: Cell) => boolean> = {
  none: () => false,
  alternate: c => c.index % 2 === 0,
  'every-third': c => (c.row * 2 + c.col) % 3 === 0,
}

const SHAPES: Record<HoneycombDecorConfig['shape'], (c: Cell, rows: number, cols: number) => boolean> = {
  grid: () => true,
  staircase: (c, rows, cols) => cols - 1 - c.col < ((c.row + 1) * cols) / rows,
}

const mirror = (cell: Cell, cfg: HoneycombDecorConfig): Cell => {
  const { vertical, horizontal } = parseCorner(cfg.corner)
  return {
    ...cell,
    row: vertical === 'top' ? cfg.rows - 1 - cell.row : cell.row,
    col: horizontal === 'left' ? cfg.cols - 1 - cell.col : cell.col,
  }
}

const HoneycombLayer: React.FC<{ config: HoneycombDecorConfig; className: string }> = ({ config: cfg, className }) => {
  const W = cfg.radius * Math.sqrt(3)
  const { vertical, horizontal } = parseCorner(cfg.corner)
  const dx = horizontal === 'right' ? cfg.bleed : -cfg.bleed
  const dy = vertical === 'bottom' ? cfg.bleed : -cfg.bleed
  const cells = buildGrid(cfg.radius, cfg.rows, cfg.cols).filter(c =>
    SHAPES[cfg.shape](mirror(c, cfg), cfg.rows, cfg.cols),
  )

  const width = Math.ceil(W * cfg.cols + W / 2)
  const height = Math.ceil(cfg.radius * (cfg.rows * 1.5 + 0.5))

  return (
    <svg
      className={className}
      viewBox={`0 0 ${width} ${height}`}
      style={{
        ...cornerStyle(cfg.corner, cfg.offset),
        width: cfg.maxWidth ? `min(${width}px, ${cfg.maxWidth})` : width,
        height: 'auto',
      }}
      aria-hidden="true"
    >
      <g transform={`translate(${dx} ${dy})`}>
        {cells.map(c => (
          <polygon
            key={c.index}
            points={hexPts(c.cx, c.cy, cfg.radius)}
            strokeWidth={cfg.strokeWidth}
            strokeLinejoin="round"
            opacity={cfg.opacity}
            style={{
              stroke: themeVar('decorStroke'),
              fill: FILL_PATTERNS[cfg.fill](c) ? themeVar('decorFill') : 'none',
              fillOpacity: cfg.fillOpacity,
            }}
          />
        ))}
      </g>
    </svg>
  )
}

const HoneycombDecor: React.FC<{ config: HoneycombDecorConfig }> = ({ config }) => {
  const { mobile, ...desktop } = config
  if (!mobile) return <HoneycombLayer config={desktop} className="corner-decor" />
  return (
    <>
      <HoneycombLayer config={desktop} className="corner-decor decor-desktop" />
      <HoneycombLayer config={{ ...desktop, ...mobile }} className="decor-mobile" />
    </>
  )
}

export default HoneycombDecor
