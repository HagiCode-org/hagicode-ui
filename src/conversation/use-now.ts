import { useEffect, useState } from 'react'

/**
 * Local clock for time displays that change every second (elapsed time, countdowns). The interval exists only
 * while `enabled` is true, and the value is component state, never Redux. It refreshes immediately when the
 * hook is enabled again, so a row does not show a stale time for the first interval.
 */
export const useNow = (enabled: boolean, intervalMs = 1000): number => {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    if (!enabled) {
      return undefined
    }
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(timer)
  }, [enabled, intervalMs])

  return now
}
