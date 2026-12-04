import { FALLBACK_THEME, THEME_QUERY_PARAM, THEME_SCHEDULE, YEAR_QUERY_PARAM } from './config'
import { isThemeId, type ThemeId } from './themes'
import type { MonthDay } from './types'

export interface Season {
  themeId: ThemeId
  year: number
}

const dayKey = ({ month, day }: MonthDay) => month * 100 + day

const dateKey = (date: Date) => dayKey({ month: (date.getMonth() + 1) as MonthDay['month'], day: date.getDate() })

const isInRange = (date: Date, from: MonthDay, to: MonthDay) => {
  const k = dateKey(date)
  const f = dayKey(from)
  const t = dayKey(to)
  return f <= t ? k >= f && k <= t : k >= f || k <= t
}

export const getScheduledThemeId = (date: Date = new Date()): ThemeId =>
  THEME_SCHEDULE.find(e => isInRange(date, e.from, e.to))?.theme ?? FALLBACK_THEME

export const getEditionYear = (themeId: ThemeId, date: Date = new Date()): number => {
  const entry = THEME_SCHEDULE.find(e => e.theme === themeId)
  const year = date.getFullYear()
  if (!entry) return year
  return dateKey(date) >= dayKey(entry.from) ? year : year - 1
}

const parseYear = (value: string | null | undefined) => {
  const year = Number(value)
  return value && Number.isInteger(year) && year > 2000 ? year : null
}

export const resolveSeason = (date: Date = new Date()): Season => {
  const params = new URLSearchParams(window.location.search)
  const fromUrl = params.get(THEME_QUERY_PARAM)
  const fromEnv = import.meta.env.VITE_THEME
  const themeId = isThemeId(fromUrl) ? fromUrl : isThemeId(fromEnv) ? fromEnv : getScheduledThemeId(date)
  const year =
    parseYear(params.get(YEAR_QUERY_PARAM)) ??
    parseYear(import.meta.env.VITE_YEAR) ??
    getEditionYear(themeId, date)
  return { themeId, year }
}

export const formatText = (template: string, values: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match))
