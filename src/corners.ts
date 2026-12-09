import type React from 'react'
import type { Corner } from './theme'

export const PAGE_GUTTER = 16
export const MAP_MAX_WIDTH = 800

export const parseCorner = (corner: Corner) => {
  const [vertical, horizontal] = corner.split('-') as ['top' | 'bottom', 'left' | 'right']
  return { vertical, horizontal }
}

export const cornerStyle = (corner: Corner, offset = { x: 0, y: 0 }): React.CSSProperties => {
  const { vertical, horizontal } = parseCorner(corner)
  return {
    position: 'absolute',
    [vertical]: offset.y,
    [horizontal]: offset.x,
    transformOrigin: `${vertical} ${horizontal}`,
    pointerEvents: 'none',
    zIndex: 0,
  }
}
