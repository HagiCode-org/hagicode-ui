/**
 * The palette entries chosen last, newest first, kept in this browser's local storage. An empty query lists them on
 * top; a typed query ranks them first among equally good matches. An id whose entry no longer exists is skipped where
 * the list is read, and drops out as newer choices push it past the limit.
 */
export const PALETTE_RECENT_STORAGE_KEY = 'hagi-command-palette-recent'

/** How many ids are kept. */
export const MAX_PALETTE_RECENT_IDS = 20

/** How many recent entries an empty query lists on top. */
export const MAX_PALETTE_RECENT_SHOWN = 5

function storage(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage
  } catch {
    return null
  }
}

export function readRecentPaletteIds(storageKey: string = PALETTE_RECENT_STORAGE_KEY): string[] {
  try {
    const raw = storage()?.getItem(storageKey)
    if (!raw) {
      return []
    }
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string' && id.length > 0).slice(0, MAX_PALETTE_RECENT_IDS) : []
  } catch {
    return []
  }
}

/** Moves the id to the front. Storage that is full or blocked leaves the list as it was. */
export function recordRecentPaletteId(id: string, storageKey: string = PALETTE_RECENT_STORAGE_KEY): string[] {
  const next = [id, ...readRecentPaletteIds(storageKey).filter((existing) => existing !== id)].slice(0, MAX_PALETTE_RECENT_IDS)
  try {
    storage()?.setItem(storageKey, JSON.stringify(next))
  } catch {
    // Not remembering a choice is harmless.
  }
  return next
}
