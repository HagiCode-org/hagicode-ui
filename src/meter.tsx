import type { CSSProperties } from 'react'
import { cn } from './utils.js'

/** A share of 0 to 1 as a percentage; anything else is held to that range. */
const percent = (share: number): number => (Number.isFinite(share) ? Math.min(1, Math.max(0, share)) * 100 : 0)

const delayStyle = (delayMs: number): CSSProperties => ({ ['--meter-delay' as string]: `${delayMs}ms` }) as CSSProperties

function BarTravel() {
  return (
    <span aria-hidden="true" className="hagi-meter__travel">
      <span className="hagi-meter__spark" />
    </span>
  )
}

export type MeterProps = {
  /** Share of the track the fill covers, 0 to 1. */
  share: number
  /** Colour class of the fill, for example `bg-chart-1`. */
  barClassName: string
  /** A reference position on the same scale, 0 to 1, such as yesterday's value. Omit for a plain meter. */
  mark?: number
  /** Time the bar waits after the page has arrived, so rows charge one after another. */
  delayMs?: number
  className?: string
  barTestId?: string
}

/**
 * One bar on a quiet track. With `mark` it is a bullet gauge: the fill against a hairline on the same scale. It is
 * decorative and hidden from assistive technology, so put the figures in text beside it. Styles in `meter.css`.
 */
export function Meter({ share, barClassName, mark, delayMs = 0, className, barTestId }: MeterProps) {
  return (
    <div aria-hidden="true" className="relative">
      <div className={cn('hagi-meter__track h-2', className)}>
        <div className={cn('hagi-meter__bar', barClassName)} data-testid={barTestId} style={{ ...delayStyle(delayMs), width: `${percent(share)}%` }}>
          <BarTravel />
        </div>
      </div>
      {mark === undefined ? null : <span className="hagi-meter__mark" style={{ ...delayStyle(delayMs), left: `${percent(mark)}%` }} />}
    </div>
  )
}

export type MeterSegment = {
  key: string
  share: number
  barClassName: string
  testId?: string
}

/** A stacked bar: the segments charge one after another, left to right. Decorative, like `Meter`. */
export function SegmentedMeter({ segments, delayMs = 0, className }: { segments: MeterSegment[]; delayMs?: number; className?: string }) {
  return (
    <div aria-hidden="true" className={cn('hagi-meter__track flex h-3 gap-[2px]', className)}>
      {segments.map((segment, index) =>
        segment.share > 0 ? (
          <div
            className={cn('hagi-meter__bar hagi-meter__bar--segment', segment.barClassName)}
            data-testid={segment.testId}
            key={segment.key}
            style={{ ...delayStyle(delayMs + index * 110), width: `${percent(segment.share)}%` }}
          >
            <BarTravel />
          </div>
        ) : null,
      )}
    </div>
  )
}
