import React from 'react'
import { cornerStyle, parseCorner } from './corners'
import type { SnowflakeClusterConfig } from './theme'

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

const SnowflakeCluster: React.FC<{ config: SnowflakeClusterConfig }> = ({ config }) => {
  const [vbW, vbH] = config.viewBox
  const blurId = `snow-blur-${config.corner}`
  const hazeId = `snow-haze-${config.corner}`
  const fadeXId = `snow-fade-x-${config.corner}`
  const fadeYId = `snow-fade-y-${config.corner}`
  const fadeStart = 1 - config.fade
  const maskBounds = { x: -vbW, y: -vbH, width: vbW * 3, height: vbH * 3 }
  const { vertical, horizontal } = parseCorner(config.corner)
  const sx = horizontal === 'right' ? -1 : 1
  const sy = vertical === 'bottom' ? -1 : 1
  const mirror = `translate(${sx < 0 ? vbW : 0} ${sy < 0 ? vbH : 0}) scale(${sx} ${sy})`

  return (
    <svg
      className="corner-decor"
      viewBox={`0 0 ${vbW} ${vbH}`}
      style={{ ...cornerStyle(config.corner), width: config.width, height: 'auto' }}
      aria-hidden="true"
    >
      <defs>
        <filter id={blurId} x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="1.6" />
        </filter>
        <filter id={hazeId} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="14" />
        </filter>
        <linearGradient id={`${fadeXId}-g`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2={vbW} y2="0">
          <stop offset={fadeStart} stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <linearGradient id={`${fadeYId}-g`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={vbH}>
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
            {config.haze && (
              <path
                d={config.haze}
                fill="none"
                stroke={config.color}
                strokeWidth="38"
                strokeLinecap="round"
                opacity={config.hazeOpacity}
                filter={`url(#${hazeId})`}
              />
            )}

            <g stroke={config.color} strokeWidth="6" strokeLinecap="round">
              {config.flakes.map((f, i) => (
                <Snowflake key={i} {...f} delay={i * 0.9} />
              ))}
            </g>

            <g fill={config.color}>
              {config.dots.map((d, i) => (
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

export default SnowflakeCluster
