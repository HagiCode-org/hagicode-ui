import { useSyncExternalStore } from 'react'

/**
 * The density tier switch, for the few values a stylesheet cannot reach (a virtualized list's row gap is a number).
 * It is the same query as the `3xl:` Tailwind variant the app declares and the `@media (min-width: 128rem)` blocks: 128rem is 2048px at the
 * default root size, and it is written in rem so a raised browser font size moves the switch with it. It reads the CSS viewport
 * width only. Never branch on devicePixelRatio or resolution: Windows scaling, Retina and browser zoom already change the CSS width.
 */
export const ROOMY_DENSITY_QUERY = '(min-width: 128rem)'
const ROOMY_FALLBACK_MIN_WIDTH_PX = 2048

function readRoomy(): boolean {
  if (typeof window === 'undefined') {
    return false
  }
  if (typeof window.matchMedia === 'function') {
    return window.matchMedia(ROOMY_DENSITY_QUERY).matches
  }
  // jsdom and other hosts without matchMedia: 128rem at the default root size.
  return window.innerWidth >= ROOMY_FALLBACK_MIN_WIDTH_PX
}

function subscribe(onChange: () => void): () => void {
  const query = typeof window.matchMedia === 'function' ? window.matchMedia(ROOMY_DENSITY_QUERY) : null
  query?.addEventListener('change', onChange)
  window.addEventListener('resize', onChange)
  return () => {
    query?.removeEventListener('change', onChange)
    window.removeEventListener('resize', onChange)
  }
}

/** True from 128rem up (the roomy tier); false below it (the compact tier, the default). */
export function useRoomyDensity(): boolean {
  return useSyncExternalStore(subscribe, readRoomy, () => false)
}
