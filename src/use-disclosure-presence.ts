import { useEffect, useState } from 'react'

const prefersReducedMotion = () => (typeof window === 'undefined' || typeof window.matchMedia !== 'function' ? true : window.matchMedia('(prefers-reduced-motion: reduce)').matches)

/**
 * Keeps a disclosure body mounted for `exitMs` after it closes, so its close transition can play. `mounted` is true
 * from the moment `open` turns true until the exit has finished; `state` is what the CSS reads. A body that starts
 * closed never mounts. Without a matchMedia (tests) or under reduced motion the body leaves at once.
 */
export function useDisclosurePresence(open: boolean, exitMs = 180): { mounted: boolean; state: 'open' | 'closed' } {
  const [previousOpen, setPreviousOpen] = useState(open)
  const [lingering, setLingering] = useState(false)

  if (open !== previousOpen) {
    setPreviousOpen(open)
    setLingering(!open && !prefersReducedMotion())
  }

  useEffect(() => {
    if (!lingering) {
      return undefined
    }
    const timer = setTimeout(() => setLingering(false), exitMs)
    return () => clearTimeout(timer)
  }, [lingering, exitMs])

  return { mounted: open || lingering, state: open ? 'open' : 'closed' }
}
