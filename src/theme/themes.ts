import coloProUrl from '../assets/Colo-Pro.otf'
import winterSubtitleLettering from '../assets/lettering/winter-realta-partecipanti.svg'
import type {
  DecorConfig,
  DeepPartial,
  FontSpec,
  SnowflakeClusterConfig,
  Theme,
  ThemeTypography,
} from './types'

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

const deepMerge = <T>(base: T, override: DeepPartial<NoInfer<T>>): T => {
  if (!isPlainObject(base) || !isPlainObject(override)) return (override ?? base) as T
  const out: Record<string, unknown> = { ...base }
  for (const [key, value] of Object.entries(override)) {
    if (value === undefined) continue
    out[key] = deepMerge(base[key], value as never)
  }
  return out as T
}

const bottomHoneycombs: DecorConfig[] = [
  {
    kind: 'honeycomb', corner: 'bottom-left', radius: 17, rows: 8, cols: 6,
    strokeWidth: 1.5, opacity: 0.9, fillOpacity: 0,
    fill: 'none', shape: 'staircase', bleed: 8, maxWidth: '42vw',
    mobile: { radius: 14, rows: 7, cols: 5, maxWidth: undefined },
  },
  {
    kind: 'honeycomb', corner: 'bottom-right', radius: 17, rows: 5, cols: 5,
    strokeWidth: 1.5, opacity: 0.9, fillOpacity: 0,
    fill: 'none', shape: 'staircase', bleed: 0, maxWidth: '30vw', offset: { x: 0, y: 26 },
    mobile: { radius: 14, rows: 5, cols: 5, maxWidth: undefined, offset: { x: 0, y: 22 } },
  },
]

const baseTheme: Omit<Theme, 'id' | 'label' | 'editionName' | 'typography'> = {
  texts: {
    documentTitle: 'SDR {year} {edition} — Alveare delle Associazioni',
    title: 'Solstizio\ndi Ruolo {year}',
    tagline: '',
    subtitle: 'Realtà partecipanti',
    footer: 'SDR {year} · Alveare delle Associazioni',
    signature: 'Fra Lovelace © {year}',
  },
  colors: {
    background: '#5023a4',
    title: '#ffd000',
    titleShadow: '0 0 14px rgba(255,180,0,0.6), 0 0 30px rgba(255,140,0,0.3)',
    tagline: '#ffd000',
    taglineShadow: 'none',
    subtitle: '#f08c00',
    subtitleShadow: '0 0 10px rgba(240,140,0,0.3)',
    footer: '#d4b8ff',
    hexBorder: '#ffb200',
    decorStroke: '#ffb200',
    decorFill: 'rgb(255,178,0)',
    tooltipBackground: 'rgba(10, 10, 25, 0.92)',
    tooltipText: '#fff',
    tooltipLabel: '#ffb200',
  },
  decor: bottomHoneycombs,
  particles: null,
  konami: {
    lines: ['PARTE DELLA CIURMA', "PARTE DELL'ALVEARE"],
    music: { youtubeId: 'RVyJmhiJjA8', start: 14 },
    credit: 'By Francesca "Leia" Sacco',
    creditColor: 'rgba(255, 200, 80, 0.4)',
    overlayBackground: 'radial-gradient(ellipse at center, rgba(46,8,112,0.95) 0%, rgba(8,0,24,0.98) 70%)',
    text: {
      gradient: ['#ffe566', '#ffb200', '#cc6600'],
      stroke: '#1a0050',
      glow: 'rgba(255, 170, 0, 0.85)',
    },
    honey: {
      stalactiteEdge: 'rgba(160, 72, 0, 0.72)',
      stalactiteBody: 'rgba(255, 185, 0, 0.95)',
      stalactiteHighlight: 'rgba(255, 210, 30, 0.92)',
      stalactiteShine: 'rgba(255, 245, 160, 0.32)',
      threadRgb: '255, 175, 0',
      drop: ['rgba(255, 235, 110, 0.98)', 'rgba(255, 155, 0, 0.95)', 'rgba(130, 55, 0, 0.88)'],
      dropShine: 'rgba(255, 248, 200, 0.52)',
      pool: ['rgba(255, 172, 0, 0.92)', 'rgba(210, 118, 0, 0.95)', 'rgba(128, 56, 0, 0.98)', 'rgba(64, 24, 0, 1)'],
      shimmerRgb: '255, 240, 130',
      rippleRgb: '255, 215, 70',
    },
  },
}

const winterSnow: SnowflakeClusterConfig = {
  kind: 'snowflakes',
  corner: 'top-left',
  width: 'clamp(150px, 27vw, 380px)',
  viewBox: [280, 290],
  color: '#ffffff',
  haze: 'M 20 40 Q 55 150 165 175 T 285 295',
  hazeWidth: 38,
  hazeOpacity: 0.2,
  fade: 0.35,
  flakes: [
    { x: 85, y: 83, size: 24, opacity: 0.95 },
    { x: 80, y: 123, size: 42, opacity: 1 },
    { x: 154, y: 107, size: 42, opacity: 1 },
    { x: 126, y: 170, size: 28, opacity: 0.85 },
    { x: 172, y: 168, size: 34, opacity: 0.9 },
  ],
  dots: [
    { x: 90, y: 19, size: 2.5, blur: false },
    { x: 96, y: 48, size: 4.5, blur: false },
    { x: 133, y: 21, size: 1.5, blur: false },
    { x: 167, y: 199, size: 2.5, blur: false },
    { x: 216, y: 244, size: 3, blur: false },
    { x: 204, y: 87, size: 6, blur: true },
    { x: 252, y: 138, size: 7, blur: true },
    { x: 171, y: 193, size: 11, blur: true },
    { x: 214, y: 191, size: 7, blur: true },
    { x: 237, y: 227, size: 6, blur: true },
    { x: 227, y: 262, size: 6, blur: true },
  ],
  mobile: {
    anchor: { to: 'header', offsetBottom: 44 },
    width: '46vw',
    viewBox: [200, 250],
    haze: 'M 48 0 Q 10 40 12 100 C 13 140 16 160 22 172 Q 44 238 200 236',
    hazeWidth: 24,
    hazeOpacity: 0.22,
    fade: 0.12,
    fadeTop: 0.2,
    flakes: [
      { x: 34, y: 22, size: 18, opacity: 0.9 },
      { x: 14, y: 70, size: 24, opacity: 1 },
      { x: 14, y: 118, size: 18, opacity: 0.85 },
      { x: 24, y: 166, size: 22, opacity: 0.95 },
      { x: 56, y: 208, size: 22, opacity: 1 },
      { x: 104, y: 228, size: 20, opacity: 0.85 },
      { x: 154, y: 236, size: 16, opacity: 0.7 },
    ],
    dots: [
      { x: 54, y: 10, size: 2.5, blur: false },
      { x: 30, y: 48, size: 2, blur: false },
      { x: 6, y: 96, size: 3, blur: false },
      { x: 30, y: 146, size: 2, blur: false },
      { x: 38, y: 194, size: 2, blur: false },
      { x: 80, y: 222, size: 2.5, blur: false },
      { x: 128, y: 234, size: 2, blur: false },
      { x: 178, y: 238, size: 2, blur: false },
      { x: 50, y: 34, size: 7, blur: true },
      { x: 40, y: 168, size: 8, blur: true },
      { x: 76, y: 212, size: 9, blur: true },
      { x: 186, y: 232, size: 7, blur: true },
    ],
  },
}

const systemSans: FontSpec = {
  family: 'Segoe UI',
  fallback: 'system-ui, -apple-system, sans-serif',
  weight: 400,
  source: { type: 'system' },
}

const summerTypography: ThemeTypography = {
  title: {
    family: 'Colo Pro', fallback: "'Lilita One', cursive", weight: 400,
    source: { type: 'file', url: coloProUrl, format: 'opentype' },
    size: 'clamp(1.8rem, 5vw, 2.8rem)', mobileSize: '2.7rem', letterSpacing: '0.04em', lineHeight: 1.15,
  },
  tagline: {
    family: 'Colo Pro', fallback: "'Lilita One', cursive", weight: 400,
    source: { type: 'file', url: coloProUrl, format: 'opentype' },
    size: 'clamp(1.4rem, 4vw, 2.1rem)', lineHeight: 1.1,
  },
  subtitle: {
    family: 'Colo Pro', fallback: "'Lilita One', cursive", weight: 400,
    source: { type: 'file', url: coloProUrl, format: 'opentype' },
    size: 'clamp(1.2rem, 3.1vw, 1.75rem)', letterSpacing: '0.03em', lineHeight: 1.2,
  },
  body: { ...systemSans, size: '0.72rem' },
  signature: { ...systemSans, size: '0.65rem' },
  konami: { family: 'Lilita One', fallback: 'cursive', weight: 400, source: { type: 'google' } },
}

const winterTypography: ThemeTypography = {
  title: {
    family: 'Forum', fallback: 'serif', weight: 400, source: { type: 'google' },
    size: 'clamp(1.8rem, 5vw, 3.4rem)', mobileSize: '2.7rem', letterSpacing: '0.04em', lineHeight: 1.15, uppercase: true,
  },
  tagline: {
    family: 'Great Vibes', fallback: 'cursive', weight: 400, source: { type: 'google' },
    size: 'clamp(1.4rem, 4vw, 2.5rem)', mobileSize: '1.75rem', lineHeight: 1.1,
  },
  subtitle: {
    family: 'Forum', fallback: 'serif', weight: 400, source: { type: 'google' },
    size: 'clamp(1.2rem, 3.1vw, 2rem)', letterSpacing: '0.05em', lineHeight: 1.2, uppercase: true,
    lettering: { src: winterSubtitleLettering, height: '0.8em' },
  },
  body: { ...systemSans, size: '0.72rem' },
  signature: { ...systemSans, size: '0.65rem' },
  konami: { family: 'Forum', fallback: 'serif', weight: 400, source: { type: 'google' } },
}

const defineTheme = (
  id: string,
  label: string,
  editionName: string,
  typography: ThemeTypography,
  overrides: DeepPartial<typeof baseTheme> = {},
): Theme => ({
  id,
  label,
  editionName,
  typography,
  ...deepMerge(baseTheme, overrides),
})

export const themes = {
  summer: defineTheme('summer', 'Estate', 'Summer Edition', summerTypography),

  winter: defineTheme('winter', 'Inverno', 'Winter Edition', winterTypography, {
    texts: {
      tagline: '{edition}',
    },
    colors: {
      background: '#990d1e',
      title: '#ffffff',
      titleShadow: '0 0 8px rgba(255,255,255,0.85), 0 0 22px rgba(255,220,220,0.55), 0 0 40px rgba(255,180,180,0.35)',
      tagline: '#fff3f3',
      taglineShadow: '0 0 6px rgba(255,255,255,0.45), 0 0 14px rgba(255,200,200,0.3)',
      subtitle: '#ffffff',
      subtitleShadow: '0 0 6px rgba(255,255,255,0.5), 0 0 16px rgba(255,200,200,0.3)',
      footer: '#f6c9cf',
      tooltipBackground: 'rgba(45, 4, 10, 0.92)',
    },
    decor: [
      winterSnow,
      { ...winterSnow, corner: 'top-right' },
      ...bottomHoneycombs,
    ],
    particles: {
      count: 80,
      colors: ['#ffffff', '#fff0f0'],
      minSize: 1.1,
      maxSize: 3.1,
      minSpeed: 0.3,
      maxSpeed: 0.7,
      drift: 0.4,
      minOpacity: 0.3,
      maxOpacity: 0.7,
      mobile: { count: 45, minSize: 1.2, maxSize: 3.2 },
    },
    konami: {
      overlayBackground: 'radial-gradient(ellipse at center, rgba(152,14,30,0.95) 0%, rgba(30,0,6,0.98) 70%)',
      text: { stroke: '#3a0008' },
    },
  }),
} satisfies Record<string, Theme>

export type ThemeId = keyof typeof themes

export const isThemeId = (value: unknown): value is ThemeId =>
  typeof value === 'string' && Object.prototype.hasOwnProperty.call(themes, value)
