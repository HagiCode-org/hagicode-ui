// A repository row's own answer to a double click that starts Super Commit. The headless run reads the status, checks
// capacity and submits before any toast can appear, so the row answers on the press instead: one ring settles on it and
// a small chip names the real state. `pending` lasts as long as the run is in flight, `done` is held for a moment after
// the task was submitted, then the row rests. Any other outcome removes the cue. Nothing loops except the busy arc.
// The ring is in repository-status-zone.css.

import { Check, Loader2 } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'

export type SuperCommitRowPhase = 'pending' | 'done'

/** How long the submitted state stays on the row before it rests. */
export const SUPER_COMMIT_ROW_DONE_HOLD_MS = 1400

export interface SuperCommitRowCueLabels {
  /** The action's name, shown on the chip. */
  action: string
  /** Read out once the task was submitted. */
  started: string
}

export const superCommitRowCueLabels: SuperCommitRowCueLabels = {
  action: 'Super Commit',
  started: 'Started',
}

interface RowCue {
  key: string
  phase: SuperCommitRowPhase
}

export interface SuperCommitRowCueController<TOutcome extends string = string> {
  /** Attributes for the row with this key: the phase drives the ring in CSS. */
  rowProps: (key: string) => { 'data-super-commit': SuperCommitRowPhase } | undefined
  /** The chip for the row with this key, or null while the row has no cue. */
  renderCue: (key: string) => ReactNode
  /**
   * Plays the press cue for `key` and follows `run` until it answers. Only the outcome `submitted` shows the check.
   * A second press while it is pending is ignored.
   */
  play: (key: string, run: () => Promise<TOutcome | void> | TOutcome | void) => void
}

export function useSuperCommitRowCue<TOutcome extends string = string>(labels: SuperCommitRowCueLabels = superCommitRowCueLabels): SuperCommitRowCueController<TOutcome> {
  const [cue, setCue] = useState<RowCue | null>(null)
  const cueRef = useRef<RowCue | null>(null)
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const mountedRef = useRef(true)

  const commit = useCallback((next: RowCue | null) => {
    cueRef.current = next
    if (mountedRef.current) {
      setCue(next)
    }
  }, [])

  const clearIfKey = useCallback(
    (key: string) => {
      if (cueRef.current?.key === key) {
        commit(null)
      }
    },
    [commit],
  )

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      if (holdTimerRef.current) {
        clearTimeout(holdTimerRef.current)
      }
    }
  }, [])

  const play = useCallback<SuperCommitRowCueController<TOutcome>['play']>(
    (key, run) => {
      if (cueRef.current?.key === key && cueRef.current.phase === 'pending') {
        return
      }
      if (holdTimerRef.current) {
        clearTimeout(holdTimerRef.current)
        holdTimerRef.current = null
      }

      commit({ key, phase: 'pending' })

      let result: ReturnType<typeof run>
      try {
        result = run()
      } catch (error) {
        clearIfKey(key)
        throw error
      }

      void Promise.resolve(result).then(
        (outcome) => {
          if (outcome === 'submitted' && cueRef.current?.key === key) {
            commit({ key, phase: 'done' })
            holdTimerRef.current = setTimeout(() => clearIfKey(key), SUPER_COMMIT_ROW_DONE_HOLD_MS)
            return
          }
          clearIfKey(key)
        },
        () => clearIfKey(key),
      )
    },
    [clearIfKey, commit],
  )

  const rowProps = useCallback((key: string) => (cue?.key === key ? { 'data-super-commit': cue.phase } : undefined), [cue])
  const renderCue = useCallback((key: string) => (cue?.key === key ? <SuperCommitRowChip phase={cue.phase} labels={labels} /> : null), [cue, labels])

  return useMemo(() => ({ rowProps, renderCue, play }), [play, renderCue, rowProps])
}

/** Spinner while the run is in flight, a check once the task was submitted. */
export function SuperCommitRowChip({ phase, labels = superCommitRowCueLabels }: { phase: SuperCommitRowPhase; labels?: SuperCommitRowCueLabels }) {
  return (
    <span role="status" data-testid="super-commit-row-cue" data-phase={phase} className="kanban-repo-cue flex shrink-0 items-center gap-1 text-xs font-medium text-foreground">
      {phase === 'pending' ? <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" aria-hidden="true" /> : <Check className="kanban-repo-cue__check h-3.5 w-3.5 text-primary" aria-hidden="true" />}
      <span>{labels.action}</span>
      {phase === 'done' ? <span className="sr-only">{labels.started}</span> : null}
    </span>
  )
}
