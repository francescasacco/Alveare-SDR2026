import React, { createContext, useContext, useEffect, useLayoutEffect, useMemo, useState } from 'react'
import { findEdition, type Edition } from '../editions'
import { THEME_RECHECK_MS } from './config'
import { formatText, resolveSeason, type Season } from './resolve'
import { themes } from './themes'
import type { FontSpec, Theme, ThemeColors, ThemeTexts } from './types'

export interface ActiveSeason {
  season: Season
  theme: Theme
  edition: Edition
  texts: ThemeTexts
}

const ThemeContext = createContext<ActiveSeason | null>(null)

const FONTS_LINK_ID = 'theme-google-fonts'
const FONT_FACES_ID = 'theme-font-faces'

const toKebab = (s: string) => s.replace(/[A-Z]/g, c => `-${c.toLowerCase()}`)

export const themeVar = (key: keyof ThemeColors) => `var(--theme-${toKebab(key)})`

export const fontFamily = ({ family, fallback }: FontSpec) => `'${family}', ${fallback}`

export const fontStyle = (font: FontSpec): React.CSSProperties => ({
  fontFamily: fontFamily(font),
  fontWeight: font.weight,
  fontSize: font.size,
  letterSpacing: font.letterSpacing,
  lineHeight: font.lineHeight,
  textTransform: font.uppercase ? 'uppercase' : 'none',
})

const googleFontsUrl = (fonts: FontSpec[]) => {
  const weights = new Map<string, Set<number>>()
  for (const f of fonts.filter(f => f.source.type === 'google')) {
    weights.set(f.family, (weights.get(f.family) ?? new Set()).add(f.weight))
  }
  if (weights.size === 0) return null
  const families = [...weights].map(
    ([family, w]) => `family=${family.replace(/ /g, '+')}:wght@${[...w].sort((a, b) => a - b).join(';')}`,
  )
  return `https://fonts.googleapis.com/css2?${families.join('&')}&display=swap`
}

const fontFacesCss = (fonts: FontSpec[]) => {
  const faces = new Map<string, string>()
  for (const f of fonts) {
    if (f.source.type !== 'file') continue
    faces.set(
      `${f.family}|${f.weight}`,
      `@font-face{font-family:'${f.family}';font-weight:${f.weight};font-display:swap;` +
        `src:url('${f.source.url}') format('${f.source.format}');}`,
    )
  }
  return [...faces.values()].join('\n')
}

const upsertHeadElement = <K extends 'link' | 'style'>(id: string, tag: K) => {
  let el = document.getElementById(id) as HTMLElementTagNameMap[K] | null
  if (!el) {
    el = document.createElement(tag)
    el.id = id
    document.head.appendChild(el)
  }
  return el
}

const loadFonts = (theme: Theme) => {
  const fonts = Object.values(theme.typography)
  upsertHeadElement(FONT_FACES_ID, 'style').textContent = fontFacesCss(fonts)

  const url = googleFontsUrl(fonts)
  if (!url) {
    document.getElementById(FONTS_LINK_ID)?.remove()
    return
  }
  const link = upsertHeadElement(FONTS_LINK_ID, 'link')
  link.rel = 'stylesheet'
  if (link.href !== url) link.href = url
}

const applyCssVariables = (theme: Theme) => {
  const root = document.documentElement
  for (const [key, value] of Object.entries(theme.colors)) {
    root.style.setProperty(`--theme-${toKebab(key)}`, value)
  }
  root.dataset.theme = theme.id
}

const formatTexts = (theme: Theme, season: Season): ThemeTexts => {
  const values = { year: season.year, edition: theme.editionName }
  return {
    documentTitle: formatText(theme.texts.documentTitle, values),
    title: formatText(theme.texts.title, values),
    tagline: formatText(theme.texts.tagline, values),
    subtitle: formatText(theme.texts.subtitle, values),
    footer: formatText(theme.texts.footer, values),
    signature: formatText(theme.texts.signature, values),
  }
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [season, setSeason] = useState(resolveSeason)

  useEffect(() => {
    const update = () => {
      const next = resolveSeason()
      setSeason(prev => (prev.themeId === next.themeId && prev.year === next.year ? prev : next))
    }
    const timer = setInterval(update, THEME_RECHECK_MS)
    document.addEventListener('visibilitychange', update)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  const value = useMemo<ActiveSeason>(() => {
    const theme = themes[season.themeId]
    return {
      season,
      theme,
      edition: findEdition(season.themeId, season.year),
      texts: formatTexts(theme, season),
    }
  }, [season])

  useLayoutEffect(() => {
    applyCssVariables(value.theme)
    loadFonts(value.theme)
    document.title = value.texts.documentTitle
  }, [value])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useSeason = () => {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useSeason must be used inside ThemeProvider')
  return ctx
}

export const useTheme = () => useSeason().theme
