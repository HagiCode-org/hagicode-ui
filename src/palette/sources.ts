import { useEffect, useMemo, useRef, useSyncExternalStore } from 'react'

/**
 * Extra entry sources for the command palette. A feature registers a source next to its own code with
 * `usePaletteSource`, and the palette lists the source's entries as one more group, so the palette never has to know
 * the feature. A command needs no keyboard binding to appear here: a source entry only needs a label and a `run`.
 */

/** Which part of the palette a query looks at. A leading prefix narrows it; anything else searches all. */
export type PaletteScope = 'all' | (string & {})

export const PALETTE_SCOPE_PREFIXES: Readonly<Record<string, string>> = {
  '>': 'commands',
  '@': 'sessions',
  '#': 'settings',
}

export interface PaletteQuery {
  scope: PaletteScope
  /** The query without its prefix, trimmed. */
  text: string
}

/** Splits a typed query into its scope prefix and the text to match. */
export function parsePaletteQuery(query: string, prefixes: Readonly<Record<string, string>> = PALETTE_SCOPE_PREFIXES): PaletteQuery {
  const trimmed = query.trimStart()
  const scope = prefixes[trimmed.charAt(0)]
  if (scope) {
    return { scope, text: trimmed.slice(1).trim() }
  }
  return { scope: 'all', text: query.trim() }
}

export interface PaletteSourceEntry {
  /** Unique within the source. */
  id: string
  label: string
  /** Secondary text shown after the label, such as the place of a setting. */
  detail?: string
  /** Text the query is matched against, besides the label. Add terms in English and other languages here. */
  search: string
  run: () => void
}

export interface PaletteSource {
  /** Unique across sources; also the group key. */
  id: string
  /** Key of the group heading; the app turns it into text. */
  groupLabelKey: string
  /** The scope that narrows the palette to this source. */
  scope: string
  /** False keeps the source out of an empty query (its list would bury the rest); its own prefix still lists it. */
  showWhenEmpty: boolean
  /** At most this many matching entries are shown; a narrower query reaches the rest. */
  maxResults: number
  getEntries: () => PaletteSourceEntry[]
}

let sources: readonly PaletteSource[] = []
const listeners = new Set<() => void>()
let version = 0

function notify(): void {
  version += 1
  listeners.forEach((listener) => listener())
}

/** The registered sources, in registration order. */
export function getPaletteSources(): readonly PaletteSource[] {
  return sources
}

/** Subscribes to source changes (for `useSyncExternalStore`). */
export function subscribePaletteSources(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getPaletteSourcesVersion(): number {
  return version
}

/** The registered sources; the component renders again when one is added or removed. */
export function usePaletteSources(): readonly PaletteSource[] {
  const current = useSyncExternalStore(subscribePaletteSources, getPaletteSourcesVersion, getPaletteSourcesVersion)
  return useMemo(() => getPaletteSources(), [current])
}

/** Adds a source and returns its removal. A source with the same id replaces the older one until it is removed. */
export function registerPaletteSource(source: PaletteSource): () => void {
  sources = [...sources.filter((candidate) => candidate.id !== source.id), source]
  notify()
  return () => {
    if (sources.includes(source)) {
      sources = sources.filter((candidate) => candidate !== source)
      notify()
    }
  }
}

/**
 * Registers a source while the calling component is mounted. `getEntries` is read when the palette opens or its query
 * changes, and always calls the component's latest function, so it may close over current state.
 */
export function usePaletteSource(source: PaletteSource): void {
  const getEntriesRef = useRef(source.getEntries)

  useEffect(() => {
    getEntriesRef.current = source.getEntries
  })

  const { id, groupLabelKey, scope, showWhenEmpty, maxResults } = source
  useEffect(() => registerPaletteSource({ id, groupLabelKey, scope, showWhenEmpty, maxResults, getEntries: () => getEntriesRef.current() }), [id, groupLabelKey, scope, showWhenEmpty, maxResults])
}
