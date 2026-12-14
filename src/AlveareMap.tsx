import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { Edition } from './editions'
import Tooltip from './Tooltip'

const FIT_PADDING = 0.02

const fitViewBoxToContent = (container: HTMLElement): string | null => {
  const svgEl = container.querySelector('svg')
  const ctm = svgEl?.getScreenCTM()
  const borders = container.querySelectorAll<SVGGraphicsElement>('.hex-border')
  if (!svgEl || !ctm || borders.length === 0) return null

  container.classList.add('measuring')
  const toUser = ctm.inverse()
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity
  borders.forEach(el => {
    const r = el.getBoundingClientRect()
    for (const [x, y] of [[r.left, r.top], [r.right, r.bottom]]) {
      const p = new DOMPoint(x, y).matrixTransform(toUser)
      minX = Math.min(minX, p.x)
      minY = Math.min(minY, p.y)
      maxX = Math.max(maxX, p.x)
      maxY = Math.max(maxY, p.y)
    }
  })
  container.classList.remove('measuring')

  const pad = Math.max(maxX - minX, maxY - minY) * FIT_PADDING
  const w = maxX - minX + pad * 2
  const h = maxY - minY + pad * 2
  if (!(w > 0 && h > 0)) return null
  svgEl.setAttribute('viewBox', `${minX - pad} ${minY - pad} ${w} ${h}`)
  return `${w} / ${h}`
}

interface TooltipState {
  logoId: number
  label: string
  x: number
  y: number
}

function pathCentroid(d: string): { cx: number; cy: number } | null {
  const pts: Array<[number, number]> = []
  let cx = 0, cy = 0
  const cmds = d.match(/[MmZzLlHhVvCcSsQqTtAa][^MmZzLlHhVvCcSsQqTtAa]*/g) ?? []
  for (const token of cmds) {
    const cmd = token[0]
    const n = (token.slice(1).match(/[-\d.e]+/g) ?? []).map(Number)
    if (cmd === 'M') {
      for (let i = 0; i + 1 < n.length; i += 2) { cx = n[i]; cy = n[i + 1]; pts.push([cx, cy]) }
    } else if (cmd === 'm') {
      for (let i = 0; i + 1 < n.length; i += 2) { cx += n[i]; cy += n[i + 1]; pts.push([cx, cy]) }
    } else if (cmd === 'L') {
      for (let i = 0; i + 1 < n.length; i += 2) { cx = n[i]; cy = n[i + 1]; pts.push([cx, cy]) }
    } else if (cmd === 'l') {
      for (let i = 0; i + 1 < n.length; i += 2) { cx += n[i]; cy += n[i + 1]; pts.push([cx, cy]) }
    } else if (cmd === 'H') {
      for (const v of n) { cx = v; pts.push([cx, cy]) }
    } else if (cmd === 'h') {
      for (const v of n) { cx += v; pts.push([cx, cy]) }
    } else if (cmd === 'V') {
      for (const v of n) { cy = v; pts.push([cx, cy]) }
    } else if (cmd === 'v') {
      for (const v of n) { cy += v; pts.push([cx, cy]) }
    } else if (cmd === 'C') {
      for (let i = 0; i + 5 < n.length; i += 6) { cx = n[i + 4]; cy = n[i + 5]; pts.push([cx, cy]) }
    } else if (cmd === 'c') {
      for (let i = 0; i + 5 < n.length; i += 6) { cx += n[i + 4]; cy += n[i + 5]; pts.push([cx, cy]) }
    } else if (cmd === 'S' || cmd === 'Q') {
      for (let i = 0; i + 3 < n.length; i += 4) { cx = n[i + 2]; cy = n[i + 3]; pts.push([cx, cy]) }
    } else if (cmd === 's' || cmd === 'q') {
      for (let i = 0; i + 3 < n.length; i += 4) { cx += n[i + 2]; cy += n[i + 3]; pts.push([cx, cy]) }
    } else if (cmd === 'T') {
      for (let i = 0; i + 1 < n.length; i += 2) { cx = n[i]; cy = n[i + 1]; pts.push([cx, cy]) }
    } else if (cmd === 't') {
      for (let i = 0; i + 1 < n.length; i += 2) { cx += n[i]; cy += n[i + 1]; pts.push([cx, cy]) }
    } else if (cmd === 'A') {
      for (let i = 0; i + 6 < n.length; i += 7) { cx = n[i + 5]; cy = n[i + 6]; pts.push([cx, cy]) }
    } else if (cmd === 'a') {
      for (let i = 0; i + 6 < n.length; i += 7) { cx += n[i + 5]; cy += n[i + 6]; pts.push([cx, cy]) }
    }
  }
  if (pts.length < 3) return null
  return {
    cx: pts.reduce((s, p) => s + p[0], 0) / pts.length,
    cy: pts.reduce((s, p) => s + p[1], 0) / pts.length,
  }
}

const parseTransform = (value: string | null): DOMMatrix => {
  const m = new DOMMatrix()
  for (const [, name, raw] of (value ?? '').matchAll(/(\w+)\s*\(([^)]*)\)/g)) {
    const a = (raw.match(/[-\d.e]+/g) ?? []).map(Number)
    if (name === 'matrix') m.multiplySelf(new DOMMatrix(a))
    else if (name === 'translate') m.translateSelf(a[0], a[1] ?? 0)
    else if (name === 'scale') m.scaleSelf(a[0], a[1] ?? a[0])
    else if (name === 'rotate') m.translateSelf(a[1] ?? 0, a[2] ?? 0).rotateSelf(a[0]).translateSelf(-(a[1] ?? 0), -(a[2] ?? 0))
  }
  return m
}

const rootMatrix = (el: Element): DOMMatrix => {
  const chain: Element[] = []
  for (let n: Element | null = el; n && n.tagName !== 'svg'; n = n.parentElement) chain.unshift(n)
  return chain.reduce((m, n) => m.multiply(parseTransform(n.getAttribute('transform'))), new DOMMatrix())
}

const rootCentroid = (path: SVGPathElement) => {
  const local = pathCentroid(path.getAttribute('d') ?? '')
  if (!local) return null
  const p = new DOMPoint(local.cx, local.cy).matrixTransform(rootMatrix(path))
  return { cx: p.x, cy: p.y }
}

const AlveareMap: React.FC<{ edition: Edition }> = ({ edition }) => {
  const { logos } = edition
  const containerRef = useRef<HTMLDivElement>(null)
  const [svg, setSvg] = useState<{ markup: string; aspectRatio: string } | null>(null)
  const svgText = svg?.markup ?? null
  const [fittedRatio, setFittedRatio] = useState<string | null>(null)
  const [tooltip, setTooltip] = useState<TooltipState | null>(null)
  const pointerType = useRef('mouse')
  useEffect(() => {
    let cancelled = false
    setSvg(null)
    setFittedRatio(null)
    fetch(edition.svg)
      .then(r => r.text())
      .then(text => {
        const parser = new DOMParser()
        const doc = parser.parseFromString(text, 'image/svg+xml')
        const svgEl = doc.documentElement
        svgEl.setAttribute('width', '100%')
        svgEl.setAttribute('height', '100%')
        svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet')
        svgEl.setAttribute('overflow', 'visible')
        Array.from(svgEl.children).forEach(child => {
          child.removeAttribute('clip-path')
          Array.from(child.children).forEach(grandchild => grandchild.removeAttribute('clip-path'))
        })

        const vb = (svgEl.getAttribute('viewBox') ?? '0 0 810 1012.49997').split(' ').map(Number)
        svgEl.querySelectorAll('mask[maskUnits="userSpaceOnUse"]:not([width])').forEach(mask => {
          mask.setAttribute('x', String(vb[0]))
          mask.setAttribute('y', String(vb[1]))
          mask.setAttribute('width', String(vb[2]))
          mask.setAttribute('height', String(vb[3]))
        })

        const { top: cropTop, bottom: cropBottom } = edition.crop
        const croppedHeight = vb[3] - cropTop - cropBottom
        svgEl.setAttribute('viewBox', `${vb[0]} ${vb[1] + cropTop} ${vb[2]} ${croppedHeight}`)

        const centerX = logos.reduce((s, l) => s + l.cx, 0) / logos.length
        const centerY = logos.reduce((s, l) => s + l.cy, 0) / logos.length

        const borderPaths = Array.from(
          doc.querySelectorAll<SVGPathElement>(`path[fill="${edition.hexBorderFill}"]`)
        )

        const wrapperEntries: Array<{ wrapper: Element; angle: number }> = []

        borderPaths.forEach(path => {
          path.setAttribute('class', 'hex-border')
          const borderClip = path.parentElement
          const imageClip = borderClip?.previousElementSibling
          if (!borderClip || !imageClip) return

          const center = rootCentroid(path)
          if (!center) return

          const logo = logos.reduce((best, curr) =>
            Math.hypot(curr.cx - center.cx, curr.cy - center.cy) <
            Math.hypot(best.cx - center.cx, best.cy - center.cy)
              ? curr : best
          )

          const wrapper = doc.createElementNS('http://www.w3.org/2000/svg', 'g')
          const isEmpty = !logo.label
          wrapper.setAttribute('class', isEmpty ? 'logo-hex-empty' : 'logo-hex popping')
          wrapper.setAttribute('data-logo-id', String(logo.id))

          borderClip.parentElement!.insertBefore(wrapper, imageClip)
          wrapper.appendChild(imageClip)
          wrapper.appendChild(borderClip)
          for (let n = wrapper.parentElement; n && n !== svgEl; n = n.parentElement) n.removeAttribute('clip-path')

          if (!isEmpty) {
            const dx = logo.cx - centerX
            const dy = logo.cy - centerY
            const rawAngle = Math.atan2(dx, -dy)
            const angle = rawAngle < 0 ? rawAngle + Math.PI * 2 : rawAngle
            wrapperEntries.push({ wrapper, angle })
          }
        })

        wrapperEntries.sort((a, b) => a.angle - b.angle)
        wrapperEntries.forEach(({ wrapper }, i) => {
          wrapper.setAttribute('style', `animation-delay: ${i * 25}ms`)
        })

        edition.imageOverrides.forEach(({ logoId, href, rotate }) => {
          const hex = svgEl.querySelector(`[data-logo-id="${logoId}"]`)
          if (!hex) return
          const imgs = hex.querySelectorAll('image')
          imgs.forEach(img => {
            img.setAttribute('href', href)
            img.setAttribute('xlink:href', href)
            const x = parseFloat(img.getAttribute('x') || '0')
            const y = parseFloat(img.getAttribute('y') || '0')
            const w = parseFloat(img.getAttribute('width') || '0')
            const h = parseFloat(img.getAttribute('height') || '0')
            const cx = x + w / 2
            const cy = y + h / 2
            img.setAttribute('transform', `rotate(${rotate} ${cx} ${cy})`)
          })
        })

        if (!cancelled) {
          setSvg({
            markup: new XMLSerializer().serializeToString(svgEl),
            aspectRatio: `${vb[2]} / ${croppedHeight}`,
          })
        }
      })
    return () => { cancelled = true }
  }, [edition, logos])

  useLayoutEffect(() => {
    if (svgText && containerRef.current) setFittedRatio(fitViewBoxToContent(containerRef.current))
  }, [svgText])

  useEffect(() => {
    if (!svgText || !containerRef.current) return
    const maxDelay = (logos.length - 1) * 25 + 400
    const timer = setTimeout(() => {
      containerRef.current?.querySelectorAll<Element>('.logo-hex.popping').forEach(el => {
        el.classList.remove('popping')
      })
    }, maxDelay)
    return () => clearTimeout(timer)
  }, [svgText, logos])

  const getLogo = (target: EventTarget) => {
    const g = (target as Element).closest('[data-logo-id]')
    if (!g) return null
    return logos.find(l => l.id === parseInt(g.getAttribute('data-logo-id') ?? '0')) ?? null
  }

  const handlePointerDown = (e: React.PointerEvent) => {
    pointerType.current = e.pointerType
  }

  const handleClick = (e: React.MouseEvent) => {
    const logo = getLogo(e.target)
    if (!logo) {
      setTooltip(null)
      return
    }
    if (pointerType.current !== 'mouse' && logo.label && tooltip?.logoId !== logo.id) {
      const hex = (e.target as Element).closest('[data-logo-id]')!.getBoundingClientRect()
      setTooltip({ logoId: logo.id, label: logo.label, x: hex.left + hex.width / 2, y: hex.top + hex.height * 0.15 })
      return
    }
    if (logo.url && logo.url !== '#') {
      window.open(logo.url, '_blank', 'noopener,noreferrer')
    }
  }

  const handlePointerMove = (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const logo = getLogo(e.target)
    if (!logo || !logo.label) {
      if (tooltip) setTooltip(null)
      return
    }
    setTooltip({ logoId: logo.id, label: logo.label, x: e.clientX, y: e.clientY })
  }

  const handlePointerLeave = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') setTooltip(null)
  }

  useEffect(() => {
    if (!tooltip) return
    const dismiss = (e: Event) => {
      if (!containerRef.current?.contains(e.target as Node)) setTooltip(null)
    }
    document.addEventListener('pointerdown', dismiss)
    window.addEventListener('scroll', dismiss, true)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      window.removeEventListener('scroll', dismiss, true)
    }
  }, [tooltip])

  const boxStyle: React.CSSProperties = {
    width: '100%',
    aspectRatio: fittedRatio ?? svg?.aspectRatio ?? edition.aspectRatio,
    flex: '0 1 auto',
    minHeight: 0,
  }

  if (svg === null) {
    return <div style={boxStyle} />
  }

  return (
    <>
      <div
        ref={containerRef}
        className="alveare-mount"
        style={boxStyle}
        onPointerDown={handlePointerDown}
        onClick={handleClick}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        dangerouslySetInnerHTML={{ __html: svg.markup }}
      />
      {tooltip && <Tooltip label={tooltip.label} x={tooltip.x} y={tooltip.y} />}
    </>
  )
}

export default AlveareMap
