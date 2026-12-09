import React, { useEffect, useRef } from 'react'
import beePng from './assets/bee.png'
import { MAP_MAX_WIDTH } from './corners'

interface BeeWanderConfig {
  zone: 'left' | 'right'
  delay: number
  minInterval: number
  maxInterval: number
  damping: number
  stiffness: number
}

const BEE_SIZE = 150

const BEES: BeeWanderConfig[] = [
  { zone: 'right', delay: 0, minInterval: 2000, maxInterval: 5000, damping: 0.93, stiffness: 0.005 },
  { zone: 'left', delay: 2800, minInterval: 3500, maxInterval: 7500, damping: 0.91, stiffness: 0.004 },
]

const BeeWander: React.FC<BeeWanderConfig> = ({
  zone,
  delay,
  minInterval,
  maxInterval,
  damping,
  stiffness,
}) => {
  const beeRef = useRef<HTMLImageElement>(null)
  const stateRef = useRef({
    x: 0, y: 0,
    vx: 0, vy: 0,
    tx: 0, ty: 0,
    nextTarget: 0,
    initialized: false,
  })

  useEffect(() => {
    let raf: number

    const getZone = () => {
      const vw = window.innerWidth
      const vh = window.innerHeight
      const containerW = Math.min(vw * 0.94, MAP_MAX_WIDTH)
      const centerL = (vw - containerW) / 2
      const centerR = centerL + containerW
      const pad = 15

      if (zone === 'right') {
        if (vw - centerR >= 80) {
          return { xMin: centerR - 80, xMax: vw - pad, yMin: 60, yMax: vh - 60 }
        }
        return { xMin: vw * 0.72, xMax: vw - pad, yMin: vh * 0.70, yMax: vh - pad }
      } else {
        if (centerL >= 80) {
          return { xMin: pad, xMax: centerL + 80, yMin: 60, yMax: vh - 60 }
        }
        return { xMin: pad, xMax: vw * 0.28, yMin: pad, yMax: vh * 0.12 }
      }
    }

    const tick = (now: number) => {
      const bee = beeRef.current
      if (!bee) { raf = requestAnimationFrame(tick); return }
      const s = stateRef.current

      if (!s.initialized) {
        const z = getZone()
        s.x = zone === 'right' ? z.xMax - 60 : z.xMin + 60
        s.y = (z.yMin + z.yMax) / 2
        s.tx = s.x
        s.ty = s.y
        s.nextTarget = now + delay + Math.random() * 600
        s.initialized = true
      }

      if (now > s.nextTarget) {
        const z = getZone()
        s.tx = z.xMin + Math.random() * (z.xMax - z.xMin)
        s.ty = z.yMin + Math.random() * (z.yMax - z.yMin)
        s.nextTarget = now + minInterval + Math.random() * (maxInterval - minInterval)
      }

      s.vx = s.vx * damping + (s.tx - s.x) * stiffness
      s.vy = s.vy * damping + (s.ty - s.y) * stiffness
      s.x += s.vx
      s.y += s.vy

      bee.style.left = `${s.x}px`
      bee.style.top = `${s.y}px`
      bee.style.transform = `translate(-50%, -50%)${zone === 'left' ? ' scaleX(-1)' : ''}`

      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [zone, delay, minInterval, maxInterval, damping, stiffness])

  return (
    <img
      ref={beeRef}
      src={beePng}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        display: 'block',
        pointerEvents: 'none',
        width: BEE_SIZE,
        height: 'auto',
        zIndex: 10,
      }}
      aria-hidden="true"
      alt=""
    />
  )
}

const Bees: React.FC = () => (
  <>
    {BEES.map((cfg, i) => (
      <BeeWander key={i} {...cfg} />
    ))}
  </>
)

export default Bees
