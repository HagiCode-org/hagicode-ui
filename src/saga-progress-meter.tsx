import { getProgressTier } from './progress-tier.js'
import { cn } from './utils.js'

/** Full rows carry the revision and the pending count; compact rows keep the essentials. */
export type SagaDensity = 'full' | 'compact'

export interface SagaProgressLabels {
  progress: (done: number, total: number) => string
  /** Accessible name of the bar. */
  meter: (done: number, total: number) => string
  blocked: (count: number) => string
  pending: (count: number) => string
}

export const sagaProgressLabels: SagaProgressLabels = {
  progress: (done, total) => `${done} of ${total} done`,
  meter: (done, total) => `${done} of ${total} items done`,
  blocked: (count) => `${count} blocked`,
  pending: (count) => `${count} pending`,
}

export interface SagaProgressMeterProps {
  done: number
  total: number
  blocked?: number
  density?: SagaDensity
  className?: string
  labels?: SagaProgressLabels
}

type SegmentKind = 'done' | 'blocked' | 'pending'

/** Up to this many items each get a segment of their own; beyond it the bar shows three proportional parts. */
export const SAGA_METER_ITEM_LIMIT = 24

/** The segments of the bar, in the order done, blocked, pending. A segment is one item, or a share of many items. */
export function sagaMeterSegments(done: number, total: number, blocked: number): Array<{ kind: SegmentKind; weight: number }> {
  const safeTotal = Math.max(0, total)
  const doneCount = Math.min(Math.max(0, done), safeTotal)
  const blockedCount = Math.min(Math.max(0, blocked), safeTotal - doneCount)
  const pendingCount = safeTotal - doneCount - blockedCount
  if (safeTotal === 0) {
    return [{ kind: 'pending', weight: 1 }]
  }
  if (safeTotal <= SAGA_METER_ITEM_LIMIT) {
    return [
      ...Array.from({ length: doneCount }, () => ({ kind: 'done' as const, weight: 1 })),
      ...Array.from({ length: blockedCount }, () => ({ kind: 'blocked' as const, weight: 1 })),
      ...Array.from({ length: pendingCount }, () => ({ kind: 'pending' as const, weight: 1 })),
    ]
  }
  return (
    [
      { kind: 'done', weight: doneCount },
      { kind: 'blocked', weight: blockedCount },
      { kind: 'pending', weight: pendingCount },
    ] as Array<{ kind: SegmentKind; weight: number }>
  ).filter((segment) => segment.weight > 0)
}

/**
 * Done of total items as a segmented meter: one segment per item (done solid, blocked dashed, pending empty), so a blocked
 * item is seen where it sits, not only counted. The bar is a `progressbar` and the same figures are written out as text.
 * Styles in `saga-progress.css`. For a decorative proportional bar use `SegmentedMeter` from `meter`.
 */
export function SagaProgressMeter({ done, total, blocked = 0, density = 'full', className, labels = sagaProgressLabels }: SagaProgressMeterProps) {
  const progressText = labels.progress(done, total)
  const meterLabel = labels.meter(done, total)
  const pending = Math.max(0, total - done - blocked)
  const segments = sagaMeterSegments(done, total, blocked)
  return (
    <div className={cn('saga-progress flex min-w-0 flex-col gap-1', className)} data-saga-density={density} data-tier={getProgressTier({ completed: done, total })}>
      <div role="progressbar" aria-label={meterLabel} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done} aria-valuetext={progressText} className="flex h-1.5 w-full gap-px">
        {segments.map((segment, index) => (
          <span
            // Segments are positional: the item at this place changes kind, so the segment fills in place.
            key={index}
            data-kind={segment.kind}
            className="saga-progress__seg h-full"
            style={{ flex: `${segment.weight} 1 0%` }}
          />
        ))}
      </div>
      <p className="flex min-w-0 flex-wrap items-center gap-x-2 text-[0.6875rem] leading-4 text-muted-foreground tabular-nums">
        <span>{progressText}</span>
        {blocked > 0 ? <span>{labels.blocked(blocked)}</span> : null}
        {density === 'full' && pending > 0 ? <span>{labels.pending(pending)}</span> : null}
      </p>
    </div>
  )
}
