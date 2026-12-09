import React from 'react'
import { fontStyle, themeVar, type FontSpec, type ThemeColors } from './theme'

interface ThemedTextProps {
  as: 'h1' | 'p'
  font: FontSpec
  color: keyof ThemeColors
  shadow: keyof ThemeColors
  margin: React.CSSProperties['margin']
  children: string
}

const ThemedText: React.FC<ThemedTextProps> = ({ as: Tag, font, color, shadow, margin, children }) => (
  <Tag
    style={{
      ...fontStyle(font),
      color: themeVar(color),
      textShadow: font.lettering ? undefined : themeVar(shadow),
      margin,
    }}
  >
    {font.lettering ? (
      <img src={font.lettering.src} alt={children} style={{ height: font.lettering.height, display: 'inline-block', verticalAlign: 'middle' }} />
    ) : (
      children
    )}
  </Tag>
)

export default ThemedText
