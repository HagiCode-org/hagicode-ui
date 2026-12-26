export interface Progress {
  completed: number
  total: number
}

export type ProgressTier = 'start' | 'mid' | 'done'

/** Colour step for a progress ratio: `start` while barely begun, `mid` from a third, `done` only when everything is. */
export function getProgressTier({ completed, total }: Progress): ProgressTier {
  if (total > 0 && completed >= total) return 'done'
  const ratio = total > 0 ? completed / total : 0
  if (ratio >= 1 / 3) return 'mid'
  return 'start'
}
