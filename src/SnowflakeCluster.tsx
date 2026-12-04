import React from 'react'
import { cornerStyle, PAGE_GUTTER, parseCorner } from './corners'
import type { Corner, DecorConfig, SnowflakeClusterConfig, SnowflakeLayout } from './theme'

const ARMS = Array.from({ length: 6 }, (_, i) => i * 60)

const SNOWFLAKE_ARM = 'M0 0V-46 M0 -30L-10 -40 M0 -30L10 -40 M0 -17L-8 -25 M0 -17L8 -25'

const Snowflake: React.FC<{ x: number; y: number; size: number; opacity: number; delay: number }> = ({
  x, y, size, opacity, delay,
}) => (
  <g transform={`translate(${x} ${y}) scale(${size / 100})`} opacity={opacity}>
    <g className="snowflake" style={{ animationDelay: `${delay}s` }}>
      {ARMS.map(angle => (
        <path key={angle} d={SNOWFLAKE_ARM} transform={`rotate(${angle})`} />
      ))}
      <circle r="7" fill="none" />
    </g>
  </g>
)

const SnowLayer: React.FC<{
  id: string
  className: string
  corner: Corner
  color: string
  layout: SnowflakeLayout
}> = ({ id, className, corner, color, layout }) => {
  const [vbW, vbH] = layout.viewBox
  const blurId = `${id}-blur`
  const hazeId = `${id}-haze`
  const fadeXId = `${id}-fade-x`
  const fadeYId = `${id}-fade-y`
  const fadeStart = 1 - layout.fade
  const maskBounds = { x: -vbW, y: -vbH, width: vbW * 3, height: vbH * 3 }
  const { vertical, horizontal } = parseCorner(corner)
  const sx = horizontal === 'right' ? -1 : 1
  const sy = vertical === 'bottom' ? -1 : 1
  const mirror = `translate(${sx < 0 ? vbW : 0} ${sy < 0 ? vbH : 0}) scale(${sx} ${sy})`
  const placement: React.CSSProperties = layout.anchor
    ? {
        position: 'absolute',
        bottom: -layout.anchor.offsetBottom,
        [horizontal]: -PAGE_GUTTER,
        pointerEvents: 'none',
        zIndex: -1,
      }
    : cornerStyle(corner)

  return (
    <svg
      className={className}
      viewBox={`0 0 ${vbW} ${vbH}`}
      style={{ ...placement, width: layout.width, height: 'auto' }}
      aria-hidden="true"
    >
      <defs>
        <filter id={blurId} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
        <filter id={hazeId} filterUnits="userSpaceOnUse" {...maskBounds}>
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <linearGradient id={`${fadeXId}-g`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={vbW} y2="0">
          <stop offset={fadeStart} stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <linearGradient id={`${fadeYId}-g`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={vbH}>
          {layout.fadeTop ? <stop offset="0" stopColor="#000" /> : null}
          {layout.fadeTop ? <stop offset={layout.fadeTop} stopColor="#fff" /> : null}
          <stop offset={fadeStart} stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id={fadeXId} maskUnits="userSpaceOnUse" {...maskBounds}>
          <rect {...maskBounds} fill={`url(#${fadeXId}-g)`} />
        </mask>
        <mask id={fadeYId} maskUnits="userSpaceOnUse" {...maskBounds}>
          <rect {...maskBounds} fill={`url(#${fadeYId}-g)`} />
        </mask>
      </defs>

      <g transform={mirror}>
        <g mask={`url(#${fadeXId})`}>
          <g mask={`url(#${fadeYId})`}>
            {layout.haze && (
              <path
                d={layout.haze}
                fill="none"
                stroke={color}
                strokeWidth={layout.hazeWidth}
                strokeLinecap="round"
                opacity={layout.hazeOpacity}
                filter={`url(#${hazeId})`}
              />
            )}

            <g stroke={color} strokeWidth="6" strokeLinecap="round">
              {layout.flakes.map((f, i) => (
                <Snowflake key={i} {...f} delay={i * 0.9} />
              ))}
            </g>

            <g fill={color}>
              {layout.dots.map((d, i) => (
                <circle
                  key={i}
                  className={d.blur ? undefined : 'snow-dot'}
                  cx={d.x}
                  cy={d.y}
                  r={d.size / 2}
                  opacity={d.blur ? 0.35 : 1}
                  filter={d.blur ? `url(#${blurId})` : undefined}
                  style={{ animationDelay: `${i * 0.6}s` }}
                />
              ))}
            </g>
          </g>
        </g>
      </g>
    </svg>
  )
}

const SnowflakeCluster: React.FC<{ config: SnowflakeClusterConfig }> = ({ config }) => {
  const { corner, color, mobile, ...desktop } = config
  return (
    <>
      <SnowLayer
        id={`snow-${corner}`}
        className={mobile ? 'snow-layer decor-desktop' : 'snow-layer'}
        corner={corner}
        color={color}
        layout={desktop}
      />
      {mobile && !mobile.anchor && (
        <SnowLayer
          id={`snow-${corner}-mobile`}
          className="snow-layer decor-mobile"
          corner={corner}
          color={color}
          layout={mobile}
        />
      )}
    </>
  )
}

export const HeaderSnow: React.FC<{ decor: DecorConfig[] }> = ({ decor }) => (
  <>
    {decor.map(cfg =>
      cfg.kind === 'snowflakes' && cfg.mobile?.anchor?.to === 'header' ? (
        <SnowLayer
          key={cfg.corner}
          id={`snow-${cfg.corner}-mobile`}
          className="snow-layer decor-mobile"
          corner={cfg.corner}
          color={cfg.color}
          layout={cfg.mobile}
        />
      ) : null,
    )}
  </>
)

export default SnowflakeCluster
