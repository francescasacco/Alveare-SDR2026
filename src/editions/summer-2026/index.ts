import { defineEdition } from '../define'
import svg from './alveare.svg'
import { logos } from './logos'

export default defineEdition({
  theme: 'summer',
  year: 2026,
  svg,
  logos,
  crop: { top: 127, bottom: 137 },
  aspectRatio: '810 / 748',
  imageOverrides: [{ logoId: 16, href: '/HOD_Logo.jpg', rotate: 180 }],
})
