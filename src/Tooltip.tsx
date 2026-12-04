import React from 'react'
import { themeVar } from './theme'

interface TooltipProps {
  label: string
  x: number
  y: number
}

const Tooltip: React.FC<TooltipProps> = ({ label, x, y }) => {
  return (
    <div
      style={{
        position: 'fixed',
        left: x,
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
