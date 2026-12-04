import React from 'react'
import HoneycombDecor from './HoneycombDecor'
import SnowflakeCluster from './SnowflakeCluster'
import type { DecorConfig } from './theme'

const CornerDecor: React.FC<{ config: DecorConfig }> = ({ config }) => {
  switch (config.kind) {
    case 'honeycomb':
      return <HoneycombDecor config={config} />
    case 'snowflakes':
      return <SnowflakeCluster config={config} />
  }
}

export default CornerDecor
