/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_THEME?: string
  readonly VITE_YEAR?: string
}

declare module '*.svg' {
  const src: string
  export default src
}
