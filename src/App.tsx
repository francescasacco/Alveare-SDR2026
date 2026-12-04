import React from 'react'
import AlveareMap from './AlveareMap'
import Bees from './BeeWander'
import CornerDecor from './CornerDecor'
import KonamiEaster from './KonamiEaster'
import ParticleLayer from './ParticleLayer'
import { HeaderSnow } from './SnowflakeCluster'
import { PAGE_GUTTER } from './corners'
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
        <h1
          style={{
            ...fontStyle(typography.title),
            color: themeVar('title'),
            textShadow: themeVar('titleShadow'),
            margin: 0,
          }}
        >
          {texts.title}
        </h1>
        {texts.tagline && (
          <p
            style={{
              ...fontStyle(typography.tagline),
              color: themeVar('tagline'),
              textShadow: themeVar('taglineShadow'),
              margin: '2px 0 0',
            }}
          >
            {texts.tagline}
          </p>
        )}
        <p
          style={{
            ...fontStyle(typography.subtitle),
            color: themeVar('subtitle'),
            textShadow: themeVar('subtitleShadow'),
            margin: '4px 0 0',
          }}
        >
          {texts.subtitle}
        </p>
      </header>

      <div
        style={{
          width: '100%',
          maxWidth: 'min(880px, 94vw)',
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
