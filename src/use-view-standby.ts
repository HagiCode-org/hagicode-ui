import { useEffect, useState } from 'react'

/** A load that ends before this never paints the standby, so a fast view never flashes it. Mirrors `--standby-grace`. */
export const VIEW_STANDBY_GRACE_MS = 140
/** How long the standby keeps its place while it leaves. Mirrors `--standby-exit` in `view-standby.css`. */
export const VIEW_STANDBY_EXIT_MS = 240
export const VIEW_STANDBY_EXIT_REDUCED_MS = 120

export type ViewStandbyPhase = 'loading' | 'leaving'

export interface ViewStandby {
  /** True while the view should still show the standby: the load itself, plus the standby's own exit. */
  holding: boolean
  phase: ViewStandbyPhase
}

type Stage = 'idle' | 'pending' | 'shown' | 'leaving'

function exitMs(): number {
  try {
    const reduced = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return reduced ? VIEW_STANDBY_EXIT_REDUCED_MS : VIEW_STANDBY_EXIT_MS
  } catch {
    return VIEW_STANDBY_EXIT_MS
  }
}

/**
 * Gives a view's loading text a stage to enter and leave on.
 *
 * - A load that ends inside the grace window is invisible: `holding` follows `loading` exactly.
 * - A load that outlived the grace window has been seen, so when it ends the standby is held for its exit
 *   (`phase: 'leaving'`) before the view mounts. The loaded view then plays its own power-on from a clean start.
 *
 * The stage is derived while rendering, so the first render after `loading` turns false already says `leaving`
 * and the loaded view never flashes between the two.
 */
export function useViewStandby(isLoading: boolean | undefined): ViewStandby {
  const loading = Boolean(isLoading)
  const [stage, setStage] = useState<Stage>(loading ? 'pending' : 'idle')

  if (loading && stage === 'idle') {
    setStage('pending')
  } else if (loading && stage === 'leaving') {
    setStage('shown')
  } else if (!loading && stage === 'pending') {
    setStage('idle')
  } else if (!loading && stage === 'shown') {
    setStage('leaving')
  }

  useEffect(() => {
    if (stage !== 'pending') {
      return undefined
    }
    const timer = window.setTimeout(() => setStage((current) => (current === 'pending' ? 'shown' : current)), VIEW_STANDBY_GRACE_MS)
    return () => window.clearTimeout(timer)
  }, [stage])

  useEffect(() => {
    if (stage !== 'leaving') {
      return undefined
    }
    const timer = window.setTimeout(() => setStage((current) => (current === 'leaving' ? 'idle' : current)), exitMs())
    return () => window.clearTimeout(timer)
  }, [stage])

  const leaving = !loading && stage === 'leaving'
  return { holding: loading || leaving, phase: leaving ? 'leaving' : 'loading' }
}
