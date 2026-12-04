import type { ThemeId } from '../theme/themes'
import type { Edition } from './types'

const modules = import.meta.glob<{ default: Edition }>('./*/index.ts', { eager: true })

export const editions: Edition[] = Object.values(modules)
  .map(m => m.default)
  .sort((a, b) => a.year - b.year)

const latest = (list: Edition[]) => list[list.length - 1]

export const findEdition = (theme: ThemeId, year: number): Edition =>
  editions.find(e => e.theme === theme && e.year === year) ??
  latest(editions.filter(e => e.theme === theme && e.year <= year)) ??
  latest(editions.filter(e => e.year <= year)) ??
  latest(editions)

export { defineEdition } from './define'
export type { Edition, LogoEntry, LogoImageOverride } from './types'
