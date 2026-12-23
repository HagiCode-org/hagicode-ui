/*
 * The lifetime a toast is given before sonner closes it, for the drain line in toast.css.
 *
 * Sonner does not put a toast's duration in the DOM, so toaster.tsx reads it from `toast.getToasts()` and writes it
 * onto the matching element as `--toast-life`. This mirrors sonner's own rule (`toast.duration || toaster duration`),
 * so a falsy duration means the toaster default and Infinity means the toast is never closed by the timer.
 */

/** The toaster-wide default duration, in milliseconds. Sonner's own default, pinned so the CSS fallback matches it. */
export const DEFAULT_TOAST_LIFETIME_MS = 4000

/** Milliseconds the toast lives, or `null` when sonner never closes it by timer. */
export function resolveToastLifetimeMs(duration: number | undefined, fallbackMs: number = DEFAULT_TOAST_LIFETIME_MS): number | null {
  const resolved = duration || fallbackMs
  return Number.isFinite(resolved) ? resolved : null
}

/**
 * Pair the toast elements on screen with their toasts. Sonner lists the elements newest first and keeps
 * `toast.getToasts()` oldest first; an element that is leaving (`data-removed`) is no longer an active toast.
 */
export function pairToastsWithElements<T, E extends { dataset: { removed?: string } }>(elements: readonly E[], activeToastsOldestFirst: readonly T[]): Array<[E, T]> {
  const live = elements.filter((element) => element.dataset.removed !== 'true')
  const newestFirst = [...activeToastsOldestFirst].reverse()
  const pairs: Array<[E, T]> = []
  live.forEach((element, index) => {
    const toast = newestFirst[index]
    if (toast !== undefined) pairs.push([element, toast])
  })
  return pairs
}
