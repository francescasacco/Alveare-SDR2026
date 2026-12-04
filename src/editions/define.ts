import type { Edition, EditionInput } from './types'

export const defineEdition = (input: EditionInput): Edition => ({
  id: `${input.theme}-${input.year}`,
  hexBorderFill: '#ffb200',
  crop: { top: 0, bottom: 0 },
  aspectRatio: '1 / 1',
  imageOverrides: [],
  ...input,
})
