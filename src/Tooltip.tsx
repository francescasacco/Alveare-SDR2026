import React, { useLayoutEffect, useRef, useState } from 'react'
import { themeVar } from './theme'

interface TooltipProps {
  label: string
  x: number
  y: number
}

const EDGE_MARGIN = 8

const Tooltip: React.FC<TooltipProps> = ({ label, x, y }) => {
  const ref = useRef<HTMLDivElement>(null)
  const [left, setLeft] = useState(x)

  useLayoutEffect(() => {
    const half = (ref.current?.offsetWidth ?? 0) / 2
    const max = document.documentElement.clientWidth - half - EDGE_MARGIN
    setLeft(Math.max(half + EDGE_MARGIN, Math.min(x, max)))
  }, [x, label])

  return (
    <div
      ref={ref}
      style={{
        position: 'fixed',
        left,
        top: y,
        transform: 'translate(-50%, -115%)',
        background: themeVar('tooltipBackground'),
        color: themeVar('tooltipText'),
        padding: '8px 14px',
        borderRadius: 8,
        fontSize: '0.8rem',
        pointerEvents: 'none',
        zIndex: 9999,
        border: `1px solid ${themeVar('hexBorder')}`,
        minWidth: 150,
        maxWidth: `calc(100vw - ${EDGE_MARGIN * 2}px)`,
        textAlign: 'center',
        backdropFilter: 'blur(4px)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.5)',
      }}
    >
      <div style={{ fontWeight: 700, color: themeVar('tooltipLabel') }}>
        {label}
      </div>
    </div>
  )
}

export default Tooltip
