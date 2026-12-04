import type { ThemeId } from '../theme/themes'

export interface LogoEntry {
  id: number
  cx: number
  cy: number
  label: string
  url: string
}

export interface LogoImageOverride {
  logoId: number
  href: string
  rotate: number
}

export interface Edition {
  id: string
  theme: ThemeId
  year: number
  svg: string
  logos: LogoEntry[]
  hexBorderFill: string
  crop: { top: number; bottom: number }
  aspectRatio: string
  imageOverrides: LogoImageOverride[]
}

export type EditionInput = Pick<Edition, 'theme' | 'year' | 'svg' | 'logos'> &
  Partial<Omit<Edition, 'id' | 'theme' | 'year' | 'svg' | 'logos'>>
