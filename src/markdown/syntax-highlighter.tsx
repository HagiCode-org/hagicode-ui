import React, { useEffect, useMemo, useState } from 'react'
import { useColorMode } from '../color-mode.js'

type PrismComponentType = React.ComponentType<Record<string, unknown>>
type PrismLightModule = PrismComponentType & {
  registerLanguage: (name: string, language: unknown) => void
}

interface LoadedPrismAssets {
  PrismLight: PrismComponentType
  oneDark: unknown
  oneLight: unknown
}

let prismAssetsPromise: Promise<LoadedPrismAssets> | null = null

function loadPrismAssets(): Promise<LoadedPrismAssets> {
  if (!prismAssetsPromise) {
    prismAssetsPromise = Promise.all([
      import('react-syntax-highlighter/dist/esm/prism-light'),
      import('react-syntax-highlighter/dist/esm/styles/prism'),
      import('react-syntax-highlighter/dist/esm/languages/prism/bash'),
      import('react-syntax-highlighter/dist/esm/languages/prism/c'),
      import('react-syntax-highlighter/dist/esm/languages/prism/clike'),
      import('react-syntax-highlighter/dist/esm/languages/prism/cpp'),
      import('react-syntax-highlighter/dist/esm/languages/prism/csharp'),
      import('react-syntax-highlighter/dist/esm/languages/prism/css'),
      import('react-syntax-highlighter/dist/esm/languages/prism/diff'),
      import('react-syntax-highlighter/dist/esm/languages/prism/go'),
      import('react-syntax-highlighter/dist/esm/languages/prism/java'),
      import('react-syntax-highlighter/dist/esm/languages/prism/javascript'),
      import('react-syntax-highlighter/dist/esm/languages/prism/jsx'),
      import('react-syntax-highlighter/dist/esm/languages/prism/json'),
      import('react-syntax-highlighter/dist/esm/languages/prism/markup'),
      import('react-syntax-highlighter/dist/esm/languages/prism/markdown'),
      import('react-syntax-highlighter/dist/esm/languages/prism/powershell'),
      import('react-syntax-highlighter/dist/esm/languages/prism/python'),
      import('react-syntax-highlighter/dist/esm/languages/prism/rust'),
      import('react-syntax-highlighter/dist/esm/languages/prism/sql'),
      import('react-syntax-highlighter/dist/esm/languages/prism/typescript'),
      import('react-syntax-highlighter/dist/esm/languages/prism/yaml'),
    ]).then(([highlighterModule, styleModule, bash, c, clike, cpp, csharp, css, diff, go, java, javascript, jsx, json, markup, markdown, powershell, python, rust, sql, typescript, yaml]) => {
      const PrismLight = highlighterModule.default as unknown as PrismLightModule
      PrismLight.registerLanguage('bash', bash.default)
      PrismLight.registerLanguage('c', c.default)
      PrismLight.registerLanguage('clike', clike.default)
      PrismLight.registerLanguage('cpp', cpp.default)
      PrismLight.registerLanguage('csharp', csharp.default)
      PrismLight.registerLanguage('css', css.default)
      PrismLight.registerLanguage('diff', diff.default)
      PrismLight.registerLanguage('go', go.default)
      PrismLight.registerLanguage('java', java.default)
      PrismLight.registerLanguage('javascript', javascript.default)
      PrismLight.registerLanguage('jsx', jsx.default)
      PrismLight.registerLanguage('json', json.default)
      PrismLight.registerLanguage('markup', markup.default)
      PrismLight.registerLanguage('markdown', markdown.default)
      PrismLight.registerLanguage('powershell', powershell.default)
      PrismLight.registerLanguage('python', python.default)
      PrismLight.registerLanguage('rust', rust.default)
      PrismLight.registerLanguage('sql', sql.default)
      PrismLight.registerLanguage('typescript', typescript.default)
      PrismLight.registerLanguage('yaml', yaml.default)

      return {
        PrismLight,
        oneDark: styleModule.oneDark,
        oneLight: styleModule.oneLight,
      }
    })
  }

  return prismAssetsPromise
}

interface SyntaxHighlighterProps {
  language: string
  children: string
  className?: string
  preTag?: string
  customStyle?: React.CSSProperties
  startLine?: number
  [key: string]: unknown
}

export const SyntaxHighlighter: React.FC<SyntaxHighlighterProps> = ({ language, children, className = '', preTag = 'div', customStyle, ...props }) => {
  const mode = useColorMode()
  const [assets, setAssets] = useState<LoadedPrismAssets | null>(null)

  useEffect(() => {
    let mounted = true

    loadPrismAssets()
      .then((loaded) => {
        if (mounted) {
          setAssets(loaded)
        }
      })
      .catch((error) => {
        console.error('Failed to load syntax highlighter assets:', error)
      })

    return () => {
      mounted = false
    }
  }, [])

  const style = useMemo(() => {
    if (!assets) {
      return undefined
    }

    return mode === 'dark' ? assets.oneDark : assets.oneLight
  }, [assets, mode])

  if (!assets || !style) {
    return (
      <pre className={`rounded-md bg-muted/60 p-3 overflow-x-auto ${className}`}>
        <code>{children}</code>
      </pre>
    )
  }

  const Prism = assets.PrismLight
  return (
    <Prism language={normalizeLanguage(language)} style={style} PreTag={preTag} className={`rounded-md ${className}`.trim()} customStyle={customStyle} {...props}>
      {children}
    </Prism>
  )
}

function normalizeLanguage(language: string): string {
  const value = (language || '').toLowerCase()

  const aliases: Record<string, string> = {
    cs: 'csharp',
    csharp: 'csharp',
    js: 'javascript',
    jsx: 'jsx',
    ts: 'typescript',
    tsx: 'typescript',
    sh: 'bash',
    shell: 'bash',
    zsh: 'bash',
    ps1: 'powershell',
    yml: 'yaml',
    html: 'markup',
    xml: 'markup',
    md: 'markdown',
    plaintext: 'markup',
    text: 'markup',
  }

  return aliases[value] ?? value
}
