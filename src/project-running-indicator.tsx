/** Counts above this are shown as `99+`, so the indicator stays the same compact size. */
const RUNNING_COUNT_CAP = 99

/** A running count as shown: the number itself, capped at `99+`. */
export function formatRunningCount(count: number): string {
  return count > RUNNING_COUNT_CAP ? `${RUNNING_COUNT_CAP}+` : String(count)
}

export interface ProjectRunningIndicatorProps {
  /** Running count of the project. Nothing is rendered for 0. */
  count: number
  /**
   * `inline`: a pill on a card's name row, with a pulsing dot and a visually hidden "n running" text. `badge`: a
   * number-only overlay on a collapsed avatar. It is `aria-hidden` because the button's accessible name already carries
   * the count.
   */
  variant: 'inline' | 'badge'
  /** The hidden text of the `inline` variant. It gets the exact count. */
  runningLabel?: (count: number) => string
}

/**
 * Shows that a project has running work and how much. The badge is absolutely positioned and adds no layout size. The
 * dot animation is limited to `motion-safe`.
 */
export function ProjectRunningIndicator({ count, variant, runningLabel = (value) => `${value} running` }: ProjectRunningIndicatorProps) {
  if (count <= 0) {
    return null
  }

  const label = formatRunningCount(count)

  if (variant === 'badge') {
    return (
      <span
        aria-hidden="true"
        data-testid="project-running-badge"
        className="pointer-events-none absolute left-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[0.6875rem] font-semibold leading-none text-primary-foreground shadow-sm"
      >
        {label}
      </span>
    )
  }

  return (
    <span
      data-testid="project-running-indicator"
      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs font-medium leading-none text-primary"
    >
      <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full rounded-full bg-primary opacity-75 motion-safe:animate-ping" />
        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
      </span>
      <span aria-hidden="true">{label}</span>
      <span className="sr-only">{runningLabel(count)}</span>
    </span>
  )
}
