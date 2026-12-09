import { defineEdition } from '../define'
import svg from './alveare.svg'
import { logos } from './logos'

export default defineEdition({
  theme: 'winter',
  year: 2026,
  svg,
  logos,
  aspectRatio: '620 / 460',
  imageOverrides: [{ logoId: 13, href: '/HOD_Logo.jpg', rotate: 180 }],
})
