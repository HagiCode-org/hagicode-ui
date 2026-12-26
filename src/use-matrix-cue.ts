import { useEffect, useRef, useState } from 'react'

/**
 * How long an entrance or cue stays attached. React moves a re-sorted row's DOM node, and a moved
 * node replays its CSS animations, so every animation is dropped once it has finished.
 */
export const MATRIX_SETTLE_MS = 1800

export interface MatrixCue {
  /** Changes on every cue, so a keyed ring restarts only when something happened */
  key: number
  /** Direction of the last count change, or null when nothing moved in the last moments */
  dir: 'up' | 'down' | null
  /** The last change was something arriving: a count that rose or something that now needs the user */
  ring: boolean
}

/**
 * Cue for a count that changes while its owner is on screen. The first value never cues, because
 * the power-on sequence already introduces it; only a later change is an event. The cue holds
 * through re-renders, so a streaming update never restarts a running animation, and rests by
 * itself once it has played.
 */
export function useMatrixCue(count: number, attention = 0): MatrixCue {
  const previous = useRef({ count, attention })
  const [cue, setCue] = useState<MatrixCue>({ key: 0, dir: null, ring: false })

  useEffect(() => {
    const before = previous.current
    if (before.count === count && before.attention === attention) {
      return undefined
    }
    previous.current = { count, attention }
    const dir = count === before.count ? null : count > before.count ? 'up' : 'down'
    const ring = dir === 'up' || attention > before.attention
    let key = 0
    setCue((current) => {
      key = current.key + 1
      return { key, dir, ring }
    })
    const timer = window.setTimeout(() => {
      setCue((current) => (current.key === key ? { key, dir: null, ring: false } : current))
    }, MATRIX_SETTLE_MS)
    return () => window.clearTimeout(timer)
  }, [count, attention])

  return cue
}

/** True for the moments after mount, while an entrance may play. */
export function useMatrixFresh(): boolean {
  const [fresh, setFresh] = useState(true)
  useEffect(() => {
    const timer = window.setTimeout(() => setFresh(false), MATRIX_SETTLE_MS)
    return () => window.clearTimeout(timer)
  }, [])
  return fresh
}
