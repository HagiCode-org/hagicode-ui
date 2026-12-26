// refractor 3 (the major react-diff-view tokenizes with) ships no type declarations. These declare the two entry points the
// file diff uses: the core highlighter and one grammar module per language.

declare module 'refractor/core.js' {
  export interface RefractorGrammar {
    (prism: unknown): void
    displayName: string
    aliases?: string[]
  }

  export interface RefractorCore {
    register(grammar: RefractorGrammar): void
    highlight(value: string, language: string): unknown
    listLanguages(): string[]
  }

  const refractor: RefractorCore
  export default refractor
}

declare module 'refractor/lang/*.js' {
  import type { RefractorGrammar } from 'refractor/core.js'
  const grammar: RefractorGrammar
  export default grammar
}
