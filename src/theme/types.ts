export type Month = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12

export interface MonthDay {
  month: Month
  day: number
}

export interface ThemeColors {
  background: string
  title: string
  titleShadow: string
  tagline: string
  taglineShadow: string
  subtitle: string
  subtitleShadow: string
  footer: string
  hexBorder: string
  decorStroke: string
  decorFill: string
  tooltipBackground: string
  tooltipText: string
  tooltipLabel: string
}

export interface ThemeTexts {
  documentTitle: string
  title: string
  tagline: string
  subtitle: string
  footer: string
  signature: string
}

export type FontSource = { type: 'google' } | { type: 'file'; url: string; format: string } | { type: 'system' }

export interface FontSpec {
  family: string
  fallback: string
  weight: number
  source: FontSource
  size?: string
  mobileSize?: string
  letterSpacing?: string
  lineHeight?: number
  uppercase?: boolean
  lettering?: { src: string; height: string }
}

export interface ThemeTypography {
  title: FontSpec
  tagline: FontSpec
  subtitle: FontSpec
  body: FontSpec
  signature: FontSpec
  konami: FontSpec
}

export type Corner = 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'

export interface HoneycombDecorConfig {
  kind: 'honeycomb'
  corner: Corner
  radius: number
  rows: number
  cols: number
  strokeWidth: number
  opacity: number
  fillOpacity: number
  fill: 'none' | 'alternate' | 'every-third'
  shape: 'grid' | 'staircase'
  bleed: number
  maxWidth?: string
  offset?: { x: number; y: number }
  mobile?: Partial<Pick<HoneycombDecorConfig, 'radius' | 'rows' | 'cols' | 'strokeWidth' | 'bleed' | 'maxWidth' | 'offset'>>
}

export interface SnowflakeLayout {
  anchor?: { to: 'header'; offsetBottom: number }
  width: string
  viewBox: [width: number, height: number]
  haze: string | null
  hazeWidth: number
  hazeOpacity: number
  fade: number
  fadeTop?: number
  flakes: Array<{ x: number; y: number; size: number; opacity: number }>
  dots: Array<{ x: number; y: number; size: number; blur: boolean }>
}

export interface SnowflakeClusterConfig extends SnowflakeLayout {
  kind: 'snowflakes'
  corner: Corner
  color: string
  mobile?: SnowflakeLayout
}

export type DecorConfig = HoneycombDecorConfig | SnowflakeClusterConfig

export interface ParticlesConfig {
  count: number
  colors: string[]
  minSize: number
  maxSize: number
  minSpeed: number
  maxSpeed: number
  drift: number
  minOpacity: number
  maxOpacity: number
  mobile?: Partial<Pick<ParticlesConfig, 'count' | 'minSize' | 'maxSize'>>
}

export interface KonamiMusic {
  youtubeId: string
  start: number
}

export interface KonamiTheme {
  lines: string[]
  music: KonamiMusic | null
  credit: string
  creditColor: string
  overlayBackground: string
  text: {
    gradient: [top: string, middle: string, bottom: string]
    stroke: string
    glow: string
  }
  honey: {
    stalactiteEdge: string
    stalactiteBody: string
    stalactiteHighlight: string
    stalactiteShine: string
    threadRgb: string
    drop: [core: string, middle: string, edge: string]
    dropShine: string
    pool: [surface: string, upper: string, middle: string, bottom: string]
    shimmerRgb: string
    rippleRgb: string
  }
}

export interface Theme {
  id: string
  label: string
  editionName: string
  texts: ThemeTexts
  typography: ThemeTypography
  colors: ThemeColors
  decor: DecorConfig[]
  particles: ParticlesConfig | null
  konami: KonamiTheme
}

export type DeepPartial<T> = T extends readonly unknown[]
  ? T
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T
