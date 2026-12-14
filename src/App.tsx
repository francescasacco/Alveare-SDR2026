import React from 'react'
import AlveareMap from './AlveareMap'
import Bees from './BeeWander'
import CornerDecor from './CornerDecor'
import KonamiEaster from './KonamiEaster'
import ParticleLayer from './ParticleLayer'
import { HeaderSnow } from './SnowflakeCluster'
import ThemedText from './ThemedText'
import { MAP_MAX_WIDTH, PAGE_GUTTER } from './corners'
import { fontStyle, themeVar, useSeason } from './theme'

const App: React.FC = () => {
  const { theme, texts, edition } = useSeason()
  const { typography, decor, particles } = theme

  return (
    <div
      className="page"
      style={{
        height: '100dvh',
        position: 'relative',
        background: themeVar('background'),
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: PAGE_GUTTER,
        ...fontStyle(typography.body),
        overflow: 'auto',
      }}
    >
      <Bees />

      {particles && <ParticleLayer config={particles} />}

      {decor.map((cfg, i) => (
        <CornerDecor key={`${theme.id}-${i}`} config={cfg} />
      ))}

      <header
        className="page-header"
        style={{ textAlign: 'center', position: 'relative', zIndex: 1, flexShrink: 0, width: '100%' }}
      >
        <HeaderSnow decor={decor} />
        <ThemedText as="h1" font={typography.title} color="title" shadow="titleShadow" margin={0}>
          {texts.title}
        </ThemedText>
        {texts.tagline && (
          <ThemedText as="p" font={typography.tagline} color="tagline" shadow="taglineShadow" margin="2px 0 0">
            {texts.tagline}
          </ThemedText>
        )}
        <ThemedText as="p" font={typography.subtitle} color="subtitle" shadow="subtitleShadow" margin="var(--subtitle-gap) 0 0">
          {texts.subtitle}
        </ThemedText>
      </header>

      <div
        className="map-area"
        style={{
          ['--map-max-width' as string]: `${MAP_MAX_WIDTH}px`,
          position: 'relative',
          zIndex: 1,
          display: 'flex',
          flexDirection: 'column',
          flex: '0 1 auto',
          minHeight: 0,
        }}
      >
        <AlveareMap edition={edition} />
      </div>

      <footer
        className="page-footer"
        style={{
          ...fontStyle(typography.body),
          color: themeVar('footer'),
          textAlign: 'center',
          position: 'relative',
          zIndex: 1,
          flexShrink: 0,
        }}
      >
        {texts.footer}
      </footer>

      <small
        style={{
          ...fontStyle(typography.signature),
          position: 'absolute',
          right: 10,
          bottom: 6,
          color: themeVar('footer'),
          opacity: 0.6,
          pointerEvents: 'none',
          zIndex: 1,
        }}
      >
        {texts.signature}
      </small>

      <KonamiEaster />
    </div>
  )
}

export default App
