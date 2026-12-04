import React, { useEffect, useRef } from 'react'
import type { ParticlesConfig } from './theme'

interface Particle {
  x: number
  y: number
  sizeT: number
  vy: number
  phase: number
  color: string
  alpha: number
}

const REFERENCE_AREA = 1440 * 900
const MIN_DENSITY = 0.35
const MOBILE_BREAKPOINT = 600

const rand = (min: number, max: number) => min + Math.random() * (max - min)

const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

const ParticleLayer: React.FC<{ config: ParticlesConfig }> = ({ config }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || prefersReducedMotion()) return

    let w = window.innerWidth
    let h = window.innerHeight
    let active = config
    let visible = config.count
    const radius = (p: Particle) => active.minSize + p.sizeT * (active.maxSize - active.minSize)

    const spawn = (y: number): Particle => ({
      x: Math.random() * w,
      y,
      sizeT: Math.random(),
      vy: rand(config.minSpeed, config.maxSpeed),
      phase: Math.random() * Math.PI * 2,
      color: config.colors[Math.floor(Math.random() * config.colors.length)],
      alpha: rand(config.minOpacity, config.maxOpacity),
    })
    const poolSize = Math.max(config.count, config.mobile?.count ?? 0)
    const particles = Array.from({ length: poolSize }, () => spawn(Math.random() * h))

    const resize = () => {
      const prevW = w
      const prevH = h
      const dpr = window.devicePixelRatio || 1
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      for (const p of particles) {
        p.x = (p.x / prevW) * w
        p.y = (p.y / prevH) * h
      }
      const isMobile = w <= MOBILE_BREAKPOINT && config.mobile
      active = isMobile ? { ...config, ...config.mobile } : config
      const density = Math.min(1, Math.max(MIN_DENSITY, (w * h) / REFERENCE_AREA))
      visible = isMobile ? active.count : Math.round(config.count * density)
    }
    resize()
    window.addEventListener('resize', resize)

    let raf: number
    let lastT = -1
    const frame = (now: number) => {
      const step = (lastT < 0 ? 16 : Math.min(now - lastT, 50)) / 16
      lastT = now
      ctx.clearRect(0, 0, w, h)
      for (let i = 0; i < visible; i++) {
        const p = particles[i]
        const r = radius(p)
        p.y += p.vy * step
        p.x += Math.sin(p.phase + now / 1500) * config.drift * step
        if (p.y - r > h) particles[i] = spawn(-r)
        else {
          if (p.x < -r) p.x = w + r
          if (p.x > w + r) p.x = -r
        }
        ctx.globalAlpha = p.alpha
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [config])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 2 }}
    />
  )
}

export default ParticleLayer
