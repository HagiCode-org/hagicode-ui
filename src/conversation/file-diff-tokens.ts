/**
 * Builds the syntax and word-level tokens of a file diff. An app that loads the diff view lazily keeps all of this in that chunk.
 *
 * - Syntax: the file extension picks a language from a small map. Its grammar loads on first use (refractor 3, the major
 *   react-diff-view tokenizes with), so a diff of one language does not load the others.
 * - Word edits: `markEdits` marks the changed words of paired lines. A line longer than the guard is left out of it.
 * - Fallback: an unknown extension, an oversized diff, a grammar that fails to load or a tokenizer error gives plain text
 *   (or unmarked text) and never stops the diff from rendering. The result is `null` in that case.
 */

import { markEdits, tokenize, type HunkTokens, type TokenizeOptions } from 'react-diff-view'
import type { HunkData } from 'react-diff-view'
import refractorCore, { type RefractorGrammar } from 'refractor/core.js'

/** Changed lines longer than this are not word-marked; they still render, with their syntax colors. */
export const MAX_WORD_MARK_LINE_LENGTH = 1_000
/** Above this many characters of diff text, syntax highlighting is skipped and the diff shows as plain text. */
export const MAX_HIGHLIGHT_CHARACTERS = 200_000

type RefractorLanguage =
  | 'bash'
  | 'c'
  | 'cpp'
  | 'csharp'
  | 'css'
  | 'diff'
  | 'go'
  | 'java'
  | 'javascript'
  | 'jsx'
  | 'json'
  | 'markdown'
  | 'markup'
  | 'powershell'
  | 'python'
  | 'rust'
  | 'scss'
  | 'sql'
  | 'toml'
  | 'tsx'
  | 'typescript'
  | 'yaml'

const LANGUAGE_BY_EXTENSION: Record<string, RefractorLanguage> = {
  ts: 'typescript',
  mts: 'typescript',
  cts: 'typescript',
  tsx: 'tsx',
  js: 'javascript',
  mjs: 'javascript',
  cjs: 'javascript',
  jsx: 'jsx',
  json: 'json',
  css: 'css',
  scss: 'scss',
  md: 'markdown',
  markdown: 'markdown',
  html: 'markup',
  htm: 'markup',
  xml: 'markup',
  svg: 'markup',
  vue: 'markup',
  py: 'python',
  cs: 'csharp',
  sh: 'bash',
  bash: 'bash',
  yml: 'yaml',
  yaml: 'yaml',
  c: 'c',
  h: 'c',
  cc: 'cpp',
  cpp: 'cpp',
  cxx: 'cpp',
  hpp: 'cpp',
  go: 'go',
  java: 'java',
  rs: 'rust',
  sql: 'sql',
  ps1: 'powershell',
  psm1: 'powershell',
  psd1: 'powershell',
  toml: 'toml',
  diff: 'diff',
  patch: 'diff',
}

// Each loader is a separate dynamic import, so Vite emits one small chunk per language and nothing is loaded up front.
const GRAMMAR_LOADERS: Record<RefractorLanguage, () => Promise<{ default: RefractorGrammar }>> = {
  bash: () => import('refractor/lang/bash.js'),
  c: () => import('refractor/lang/c.js'),
  cpp: () => import('refractor/lang/cpp.js'),
  csharp: () => import('refractor/lang/csharp.js'),
  css: () => import('refractor/lang/css.js'),
  diff: () => import('refractor/lang/diff.js'),
  go: () => import('refractor/lang/go.js'),
  java: () => import('refractor/lang/java.js'),
  javascript: () => import('refractor/lang/javascript.js'),
  jsx: () => import('refractor/lang/jsx.js'),
  json: () => import('refractor/lang/json.js'),
  markdown: () => import('refractor/lang/markdown.js'),
  markup: () => import('refractor/lang/markup.js'),
  powershell: () => import('refractor/lang/powershell.js'),
  python: () => import('refractor/lang/python.js'),
  rust: () => import('refractor/lang/rust.js'),
  scss: () => import('refractor/lang/scss.js'),
  sql: () => import('refractor/lang/sql.js'),
  toml: () => import('refractor/lang/toml.js'),
  tsx: () => import('refractor/lang/tsx.js'),
  typescript: () => import('refractor/lang/typescript.js'),
  yaml: () => import('refractor/lang/yaml.js'),
}

/** The refractor object react-diff-view's `tokenize` takes. */
type DiffRefractor = Extract<TokenizeOptions, { highlight: true }>['refractor']

const registeredLanguages = new Map<RefractorLanguage, Promise<void>>()

/** The language for a changed file's path, or null when its type is not in the small set. */
export function languageForPath(path: string): RefractorLanguage | null {
  const fileName = path.split(/[\\/]/).pop() ?? ''
  const dot = fileName.lastIndexOf('.')
  if (dot <= 0 && !fileName.startsWith('.')) {
    return null
  }
  const extension = fileName.slice(dot + 1).toLowerCase()
  return LANGUAGE_BY_EXTENSION[extension] ?? null
}

/** Registers a language, and the grammars it extends, once. A failed load is not cached so a later call can retry it. */
function registerLanguage(language: RefractorLanguage): Promise<void> {
  const cached = registeredLanguages.get(language)
  if (cached) {
    return cached
  }
  const loading = GRAMMAR_LOADERS[language]()
    .then(({ default: grammar }) => {
      refractorCore.register(grammar)
    })
    .catch((error: unknown) => {
      registeredLanguages.delete(language)
      throw error
    })
  registeredLanguages.set(language, loading)
  return loading
}

async function loadRefractorFor(language: RefractorLanguage): Promise<DiffRefractor> {
  // tsx extends jsx and typescript; the grammar modules register their own bases through refractor's shared Prism object.
  if (language === 'tsx') {
    await Promise.all([registerLanguage('jsx'), registerLanguage('typescript')])
  }
  await registerLanguage(language)
  return refractorCore as unknown as DiffRefractor
}

/**
 * The hunks with their very long changed lines removed. `markEdits` pairs lines by their numbers, so the lines that stay
 * keep their word marks and the removed ones simply get none.
 */
export function markableHunks(hunks: readonly HunkData[]): HunkData[] {
  return hunks.map((hunk) => ({
    ...hunk,
    changes: hunk.changes.filter((change) => change.content.length <= MAX_WORD_MARK_LINE_LENGTH),
  }))
}

export function diffCharacterCount(hunks: readonly HunkData[]): number {
  return hunks.reduce((total, hunk) => total + hunk.changes.reduce((sum, change) => sum + change.content.length, 0), 0)
}

/**
 * Tokens for every hunk of one file, or null when the diff should render without them. Syntax failures fall back to
 * unhighlighted tokens that still carry the word marks; a failure of the tokenizer itself gives null.
 */
export async function buildFileDiffTokens(hunks: readonly HunkData[], path: string): Promise<HunkTokens | null> {
  if (hunks.length === 0) {
    return null
  }
  const enhancers = [markEdits(markableHunks(hunks), { type: 'line' })]
  const language = languageForPath(path)
  const highlight = language !== null && diffCharacterCount(hunks) <= MAX_HIGHLIGHT_CHARACTERS

  if (highlight) {
    try {
      const refractor = await loadRefractorFor(language)
      return tokenize([...hunks], { highlight: true, refractor, language, enhancers })
    } catch {
      // Fall through to the unhighlighted tokens: the grammar could not load or the highlighter rejected the input.
    }
  }

  try {
    return tokenize([...hunks], { highlight: false, enhancers })
  } catch {
    return null
  }
}
