import { useState } from 'react'

/**
 * A commit button's ready cue. It is one finite sweep, played when the action gains changes for the
 * repository the user is already looking at: the action goes from unavailable to available while the selection stays put.
 * Moving the selection (swiping to another report, switching project or sub-repository) never plays it: the new selection
 * is the subject of the swipe, not a change in it. The cue is a key, so a new key replays it; the first render never plays
 * it (the button simply shows its state). Nothing loops, so the button rests once the
 * sweep has finished. `ai-commit-ready-cue.css` draws it: `ai-commit-highlight` on the button's frame and, when the
 * key is above 0, an `ai-commit-ready-cue` element keyed by it.
 */

export interface AiCommitReadySnapshot {
  available: boolean
  repositoryKey: string | null
}

export interface AiCommitReadyCueState {
  /** Bumped once per genuine gain; a key change replays the sweep. */
  key: number
  /** The snapshot of the last render. */
  snapshot: AiCommitReadySnapshot
  /**
   * The selection moved while the action was unavailable (for example, a swipe onto a report whose status is still loading).
   * Its first availability is the selection arriving, so it does not play; the flag clears on that rise.
   */
  arriving: boolean
}

export function createAiCommitReadyCueState(snapshot: AiCommitReadySnapshot): AiCommitReadyCueState {
  return { key: 0, snapshot, arriving: false }
}

/** The cue state after a render that saw `next`. Selection moves never bump the key; genuine gains on the same selection do. */
export function nextAiCommitReadyCue(state: AiCommitReadyCueState, next: AiCommitReadySnapshot): AiCommitReadyCueState {
  const moved = state.snapshot.repositoryKey !== next.repositoryKey
  let { key, arriving } = state

  if (moved) {
    // A selection that is already available is simply shown. One that is not will become available as its status arrives.
    arriving = !next.available
  } else if (next.available && !state.snapshot.available) {
    if (arriving) {
      arriving = false
    } else {
      key += 1
    }
  }

  return { key, snapshot: next, arriving }
}

/** The cue key after a render that saw `next`, given the state of the render before. */
export function nextAiCommitReadyCueKey(state: AiCommitReadyCueState, next: AiCommitReadySnapshot): number {
  return nextAiCommitReadyCue(state, next).key
}

/**
 * Returns the cue key for this render. The state is kept in React state and updated during render (React's pattern for
 * state that depends on the previous render), so no effect runs and no extra render is needed for the first sweep.
 */
export function useAiCommitReadyCueKey(available: boolean, repositoryKey: string | null): number {
  const [cue, setCue] = useState(() => createAiCommitReadyCueState({ available, repositoryKey }))
  if (cue.snapshot.available !== available || cue.snapshot.repositoryKey !== repositoryKey) {
    setCue(nextAiCommitReadyCue(cue, { available, repositoryKey }))
  }
  return cue.key
}
