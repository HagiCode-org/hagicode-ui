import { scorePaletteMatch } from './match.js'
import { MAX_PALETTE_RECENT_SHOWN } from './recent.js'
import { parsePaletteQuery } from './sources.js'

/** What the palette needs to know about one entry. An app adds its own fields, such as what choosing it does. */
export interface PaletteListEntry {
  /** Unique across groups. */
  id: string
  /** The id of the group the entry is listed under. */
  group: string
  label: string
  /** Secondary text shown after the label. */
  detail?: string
  /** Text the query is matched against, besides the label. */
  search: string
}

/** One group of entries. The order of the groups is their usual order in the list. A `PaletteSource` fits as it is. */
export interface PaletteGroup {
  id: string
  /** The scope that narrows the palette to this group. */
  scope: string
  /** False keeps the group out of an empty query without a prefix. Default true. */
  showWhenEmpty?: boolean
  /** At most this many matching entries are shown. No limit when absent. */
  maxResults?: number
}

/** The group an empty query lists the recently chosen entries under. */
export const RECENT_PALETTE_GROUP = 'recent'

/** Lower case, no diacritics, trimmed: the form both the query and each label are compared in. */
export function normalizeSearchText(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()
}

/** The groups of the filtered entries, in the order they first appear. */
export function groupsInOrder(entries: readonly PaletteListEntry[]): string[] {
  return [...new Set(entries.map((entry) => entry.group))]
}

interface RankedEntry<E> {
  entry: E
  score: number
  index: number
}

function capGroups<E extends PaletteListEntry>(ranked: readonly RankedEntry<E>[], groups: readonly PaletteGroup[]): RankedEntry<E>[] {
  const counts = new Map<string, number>()
  return ranked.filter(({ entry }) => {
    const limit = groups.find((group) => group.id === entry.group)?.maxResults
    if (limit === undefined) {
      return true
    }
    const count = counts.get(entry.group) ?? 0
    counts.set(entry.group, count + 1)
    return count < limit
  })
}

export interface FilterPaletteOptions {
  /** Ids of the entries chosen last, newest first. */
  recentIds?: readonly string[]
  /** How many of them an empty query lists on top. */
  maxRecent?: number
  /** Query prefixes and the scope each one names. Default `>` commands, `@` sessions, `#` settings. */
  prefixes?: Readonly<Record<string, string>>
}

/**
 * The entries that match the query, in the order the list shows them. A scope prefix keeps the groups of that scope.
 *
 * An empty query lists the recently chosen entries first under `RECENT_PALETTE_GROUP`, then every group in its usual
 * order. A typed query is scored (see `scorePaletteMatch`): the group with the best match comes first, and inside a
 * group the better match comes first, a recently chosen entry first among equal ones.
 */
export function filterPaletteEntries<E extends PaletteListEntry>(
  entries: readonly E[],
  query: string,
  groups: readonly PaletteGroup[],
  { recentIds = [], maxRecent = MAX_PALETTE_RECENT_SHOWN, prefixes }: FilterPaletteOptions = {},
): E[] {
  const { scope, text } = parsePaletteQuery(query, prefixes)
  const needle = normalizeSearchText(text)
  const defaultRank = (id: string) => {
    const rank = groups.findIndex((group) => group.id === id)
    return rank < 0 ? groups.length : rank
  }
  const recentRank = new Map(recentIds.map((id, rank) => [id, rank]))
  const candidates = entries.filter((entry) => scope === 'all' || groups.find((group) => group.id === entry.group)?.scope === scope)

  if (!needle) {
    const byId = new Map(candidates.map((entry) => [entry.id, entry]))
    const recent = recentIds
      .map((id) => byId.get(id))
      .filter((entry): entry is E => entry !== undefined)
      .slice(0, maxRecent)
    const recentSet = new Set(recent.map((entry) => entry.id))
    const rest = candidates
      .map((entry, index) => ({ entry, score: 0, index }))
      .filter(({ entry }) => !recentSet.has(entry.id) && (scope !== 'all' || groups.find((group) => group.id === entry.group)?.showWhenEmpty !== false))
      .sort((a, b) => defaultRank(a.entry.group) - defaultRank(b.entry.group) || a.index - b.index)
    return [...recent.map((entry) => ({ ...entry, group: RECENT_PALETTE_GROUP })), ...capGroups(rest, groups).map(({ entry }) => entry)]
  }

  const ranked: RankedEntry<E>[] = []
  candidates.forEach((entry, index) => {
    const score = scorePaletteMatch(needle, normalizeSearchText(entry.label), normalizeSearchText(entry.search))
    if (score !== null) {
      ranked.push({ entry, score, index })
    }
  })
  const bestOfGroup = new Map<string, number>()
  for (const { entry, score } of ranked) {
    bestOfGroup.set(entry.group, Math.max(bestOfGroup.get(entry.group) ?? 0, score))
  }
  const recentOf = (entry: E) => recentRank.get(entry.id) ?? Number.MAX_SAFE_INTEGER
  ranked.sort(
    (a, b) =>
      (bestOfGroup.get(b.entry.group) ?? 0) - (bestOfGroup.get(a.entry.group) ?? 0) ||
      defaultRank(a.entry.group) - defaultRank(b.entry.group) ||
      b.score - a.score ||
      recentOf(a.entry) - recentOf(b.entry) ||
      a.index - b.index,
  )
  return capGroups(ranked, groups).map(({ entry }) => entry)
}
