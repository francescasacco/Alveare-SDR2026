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
    className="themed-text"
    style={{
      ...fontStyle(font),
      fontSize: undefined,
      ['--font-size' as string]: font.size,
      ['--font-size-mobile' as string]: font.mobileSize ?? font.size,
      color: themeVar(color),
      textShadow: font.lettering ? undefined : themeVar(shadow),
      margin,
    }}
  >
    {font.lettering ? (
      <img src={font.lettering.src} alt={children} style={{ height: font.lettering.height, display: 'inline-block', verticalAlign: 'middle' }} />
    ) : (
      children.split('\n').map((line, i) => (
        <React.Fragment key={i}>
          {i > 0 && <> <br className="break-mobile" /></>}
          {line}
        </React.Fragment>
      ))
    )}
  </Tag>
)

export default ThemedText
