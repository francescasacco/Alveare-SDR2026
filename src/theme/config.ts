import type { ThemeId } from './themes'
import type { MonthDay } from './types'

export interface ThemeScheduleEntry {
  theme: ThemeId
  from: MonthDay
  to: MonthDay
}

export const THEME_SCHEDULE: ThemeScheduleEntry[] = [
  { theme: 'summer', from: { month: 6, day: 1 }, to: { month: 11, day: 30 } },
  { theme: 'winter', from: { month: 12, day: 1 }, to: { month: 5, day: 31 } },
]

export const FALLBACK_THEME: ThemeId = 'summer'

export const THEME_QUERY_PARAM = 'theme'

export const YEAR_QUERY_PARAM = 'year'

export const THEME_RECHECK_MS = 60 * 60 * 1000
