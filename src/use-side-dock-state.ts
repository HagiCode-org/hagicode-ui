import { useCallback, useState } from 'react'

interface SideDockState<T> {
  sessionId: string | null | undefined
  open: boolean
  /** The tab the user chose last. It is kept while the dock is closed, so reopening lands where they left it. */
  tab: T | null
}

export interface SideDockControls<T extends string = string> {
  open: boolean
  /** The remembered tab. It may not be available right now; resolve it with `resolveSideDockTab`. */
  tab: T | null
  /** Opens the dock on this tab (it stays open when it already is). Closing is `toggle`. */
  select: (tab: T) => void
  /** Opens or closes the dock on whatever tab it already remembers. */
  toggle: () => void
}

/**
 * The tab that is shown for the remembered choice: the choice itself when it is available, otherwise the first
 * available tab, or null when there is no tab at all.
 */
export function resolveSideDockTab<T extends string>(remembered: T | null, available: readonly T[]): T | null {
  if (remembered && available.includes(remembered)) {
    return remembered
  }
  return available[0] ?? null
}

/**
 * Open state and chosen tab of the side dock in one conversation view. It starts closed, which lets the app keep the
 * work behind its tabs off, and it is tied to one session: switching to another session shows that dock closed again.
 */
export function useSideDockState<T extends string = string>(sessionId: string | null | undefined): SideDockControls<T> {
  const [state, setState] = useState<SideDockState<T>>({ sessionId, open: false, tab: null })
  const current: SideDockState<T> = state.sessionId === sessionId ? state : { sessionId, open: false, tab: null }

  const select = useCallback(
    (tab: T) => {
      setState({ sessionId, open: true, tab })
    },
    [sessionId],
  )

  const toggle = useCallback(() => {
    setState((previous) => {
      const base: SideDockState<T> = previous.sessionId === sessionId ? previous : { sessionId, open: false, tab: null }
      return { ...base, open: !base.open }
    })
  }, [sessionId])

  return { open: current.open, tab: current.tab, select, toggle }
}
