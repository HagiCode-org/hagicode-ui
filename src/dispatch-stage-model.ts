// The pure rules behind the Dispatch Stage (the wait while a HagiTask is queued or a proposal is created).
//
// Nothing here reads the DOM or the clock: the stage passes in the elapsed time it measured, so the rules are testable.

/** How many notches circle the emblem. */
export const DISPATCH_NOTCH_COUNT = 12

/**
 * The charge is a time gauge, not a progress meter: the backend gives no percentage, so the ring decelerates toward
 * its last notch and never lights it. It is decorative (hidden from assistive technology) and never labelled as a share.
 * `DISPATCH_CHARGE_TAU_MS` is the time to light about 63% of the notches that can light.
 */
export const DISPATCH_CHARGE_TAU_MS = 20_000

/** Elapsed times at which the stage's wording changes: still working, taking longer, waiting on the server. */
export const DISPATCH_PATIENCE_STEPS_MS = [8_000, 20_000, 45_000] as const

export type DispatchPatienceLevel = 0 | 1 | 2 | 3

export type DispatchPhaseState = 'done' | 'active' | 'pending'

export type DispatchPhase = {
  key: string
  label: string
  state: DispatchPhaseState
}

/** Notches lit after `elapsedMs`: 0 at the start, at most `count - 1` however long the wait runs. */
export function resolveChargedNotches(elapsedMs: number, count: number = DISPATCH_NOTCH_COUNT): number {
  if (!Number.isFinite(elapsedMs) || elapsedMs <= 0 || count <= 1) {
    return 0
  }
  const share = 1 - Math.exp(-elapsedMs / DISPATCH_CHARGE_TAU_MS)
  return Math.min(count - 1, Math.floor(share * count))
}

/** Which wording tier the wait is in. */
export function resolvePatienceLevel(elapsedMs: number): DispatchPatienceLevel {
  if (!Number.isFinite(elapsedMs) || elapsedMs < DISPATCH_PATIENCE_STEPS_MS[0]) {
    return 0
  }
  if (elapsedMs < DISPATCH_PATIENCE_STEPS_MS[1]) {
    return 1
  }
  return elapsedMs < DISPATCH_PATIENCE_STEPS_MS[2] ? 2 : 3
}

/** `m:ss`, from 0:00, for the elapsed clock. */
export function formatDispatchElapsed(elapsedMs: number): string {
  const totalSeconds = Number.isFinite(elapsedMs) ? Math.max(0, Math.floor(elapsedMs / 1000)) : 0
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}:${seconds.toString().padStart(2, '0')}`
}

/**
 * The phases of a submit that the client can actually observe. A phase is `done` only when the client saw it finish
 * (the form passed its checks, the requirement check passed); the last phase stays `pending` because the stage ends
 * when the drawer folds into the new card, not on a timer.
 */
export function buildDispatchPhases(input: {
  checked?: { key: string; label: string } | null
  working: { key: string; label: string }
  landing?: { key: string; label: string } | null
}): DispatchPhase[] {
  const phases: DispatchPhase[] = []
  if (input.checked) {
    phases.push({ ...input.checked, state: 'done' })
  }
  phases.push({ ...input.working, state: 'active' })
  if (input.landing) {
    phases.push({ ...input.landing, state: 'pending' })
  }
  return phases
}
