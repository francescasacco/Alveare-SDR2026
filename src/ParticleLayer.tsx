import React, { useEffect, useRef } from 'react'
import type { ParticlesConfig } from './theme'

interface Particle {
  x: number
  y: number
  r: number
  vy: number
  phase: number
  color: string
  alpha: number
}

const rand = (min: number, max: number) => min + Math.random() * (max - min)

const prefersReducedMotion = () =>
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

const ParticleLayer: React.FC<{ config: ParticlesConfig }> = ({ config }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || prefersReducedMotion()) return

    let w = 0, h = 0
    const resize = () => {
      const dpr = window.devicePixelRatio || 1
      w = window.innerWidth
      h = window.innerHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const spawn = (y: number): Particle => ({
      x: Math.random() * w,
      y,
      r: rand(config.minSize, config.maxSize),
      vy: rand(config.minSpeed, config.maxSpeed),
      phase: Math.random() * Math.PI * 2,
      color: config.colors[Math.floor(Math.random() * config.colors.length)],
      alpha: rand(config.minOpacity, config.maxOpacity),
    })
    const particles = Array.from({ length: config.count }, () => spawn(Math.random() * h))

    let raf: number
    let lastT = -1
    const frame = (now: number) => {
      const step = (lastT < 0 ? 16 : Math.min(now - lastT, 50)) / 16
      lastT = now
      ctx.clearRect(0, 0, w, h)
      particles.forEach((p, i) => {
        p.y += p.vy * step
        p.x += Math.sin(p.phase + now / 1500) * config.drift * step
        if (p.y - p.r > h) particles[i] = spawn(-p.r)
        else {
          if (p.x < -p.r) p.x = w + p.r
          if (p.x > w + p.r) p.x = -p.r
        }
        ctx.globalAlpha = p.alpha
        ctx.fillStyle = p.color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fill()
      })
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
