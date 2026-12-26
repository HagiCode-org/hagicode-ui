import { useEffect, useRef, useState, type ComponentType, type CSSProperties, type ReactNode } from 'react'
import { cn } from './utils.js'

/** Notches of the gauge. Ten reads as tenths at a glance and fits a narrow card. */
export const GAUGE_NOTCHES = 10

const FRESH_NOTCH_MS = 900

export type StatSize = 'S' | 'M' | 'L'

export interface StatDelta {
  /** Changes with every change, so keyed elements replay their cue. */
  id: number
  /** Signed difference to show. */
  amount: number
}

/** Entrance order of a part inside a card: 60ms between parts. */
export function statRise(index: number): CSSProperties {
  return { '--stat-i': index } as CSSProperties
}

export interface NotchGaugeProps {
  /** 0 to 1. */
  ratio: number
  label: string
}

/**
 * Ten notches, filled left to right. They light one after another when the card arrives, and a notch that fills while
 * the card is on screen flashes once. Everything else is still.
 */
export function NotchGauge({ ratio, label }: NotchGaugeProps) {
  const clamped = Math.min(1, Math.max(0, Number.isFinite(ratio) ? ratio : 0))
  const filled = Math.round(clamped * GAUGE_NOTCHES)
  const previous = useRef(filled)
  const [fresh, setFresh] = useState<{ from: number; to: number } | null>(null)

  useEffect(() => {
    const before = previous.current
    previous.current = filled
    if (filled <= before) {
      setFresh(null)
      return undefined
    }
    setFresh({ from: before, to: filled })
    const timer = setTimeout(() => setFresh(null), FRESH_NOTCH_MS)
    return () => clearTimeout(timer)
  }, [filled])

  return (
    <div role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(clamped * 100)} className="stat-gauge">
      {Array.from({ length: GAUGE_NOTCHES }, (_, index) => (
        <span
          key={index}
          aria-hidden="true"
          className="stat-notch"
          data-on={index < filled ? '' : undefined}
          data-fresh={fresh && index >= fresh.from && index < fresh.to ? '' : undefined}
          style={statRise(index)}
        />
      ))}
    </div>
  )
}

export interface StatReadoutProps {
  size: StatSize
  /** The source's glyph, such as a lucide icon. */
  icon: ComponentType<{ className?: string }>
  /** The source's name. Visible from M up, screen-reader text at S. */
  label: string
  /** The figure the card is about: a counted number, or short text. */
  figure: ReactNode
  /** Class names for the figure line (type step, mono for identifiers). */
  figureClassName?: string
  /** Let the figure wrap (a sentence) instead of staying on one truncated line (a number). */
  figureWrap?: boolean
  /** What the figure is, one line. */
  caption?: ReactNode
  /** Change cue for the figure; the chip and the pulse play once and rest. */
  delta?: { delta: StatDelta | null; text: (amount: number) => string } | null
  /** Notch gauge under the text, shown from M up. */
  gauge?: NotchGaugeProps | null
  /** A further quiet line, shown from M up. */
  detail?: ReactNode
  /** Content below everything else (links, actions), shown at L. */
  footer?: ReactNode
  className?: string
}

const TILE_BY_SIZE: Record<StatSize, string> = { S: 'size-6', M: 'size-8', L: 'size-10' }
const GLYPH_BY_SIZE: Record<StatSize, string> = { S: 'size-3.5', M: 'size-4', L: 'size-5' }

/**
 * A figure card's content: a tone tile with a glyph, the figure big enough to read from across the desk, one caption line, and (from M) a notch gauge. Parts rise into place 60ms apart when the card arrives.
 * A change of the figure while the card is shown adds a delta chip and a one-time ring on the plate. The tone is
 * `--stat-tone` on an ancestor; the ring needs a positioned ancestor. Styles in `stat-readout.css`.
 */
export function StatReadout({ size, icon: Icon, label, figure, figureClassName, figureWrap = false, caption, delta, gauge, detail, footer, className }: StatReadoutProps) {
  const cue = delta?.delta ?? null
  const compact = size === 'S'

  return (
    <div className={cn('min-w-0', className)}>
      {cue ? <span key={cue.id} aria-hidden="true" className="stat-pulse" /> : null}
      <div className={cn('flex min-w-0 gap-2.5', compact ? 'items-center' : 'items-start')}>
        <span aria-hidden="true" className={cn('stat-tile stat-rise flex shrink-0 items-center justify-center rounded-md', TILE_BY_SIZE[size])} style={statRise(0)}>
          <Icon className={GLYPH_BY_SIZE[size]} />
        </span>

        <div className="min-w-0 flex-1">
          <div className={cn('stat-rise relative min-w-0', compact ? 'flex items-baseline gap-2' : 'block')} style={statRise(1)}>
            {compact ? <span className="sr-only">{label}</span> : null}
            <div
              className={cn(
                'min-w-0 font-semibold tabular-nums text-foreground',
                !figureWrap && 'truncate',
                compact ? 'shrink-0 text-base leading-6' : size === 'L' ? 'text-3xl leading-tight' : 'text-2xl leading-tight',
                figureClassName,
              )}
            >
              {figure}
            </div>
            {compact && caption ? <p className="min-w-0 flex-1 truncate text-xs leading-4 text-muted-foreground">{caption}</p> : null}
            {cue && delta ? (
              <span key={cue.id} aria-hidden="true" className="stat-delta" data-dir={cue.amount < 0 ? 'down' : 'up'}>
                {delta.text(cue.amount)}
              </span>
            ) : null}
          </div>

          {!compact ? (
            <p className="stat-rise mt-0.5 min-w-0 truncate text-xs leading-4 text-muted-foreground" style={statRise(2)}>
              <span className="font-medium text-foreground">{label}</span>
              {caption ? <span aria-hidden="true"> · </span> : null}
              {caption}
            </p>
          ) : null}
          {!compact && detail ? (
            <p className="stat-rise min-w-0 line-clamp-2 text-xs leading-4 text-muted-foreground" style={statRise(3)}>
              {detail}
            </p>
          ) : null}
        </div>
      </div>

      {!compact && gauge ? (
        <div className="stat-rise mt-2" style={statRise(4)}>
          <NotchGauge {...gauge} />
        </div>
      ) : null}
      {size === 'L' && footer ? (
        <div className="stat-rise mt-2 min-w-0" style={statRise(5)}>
          {footer}
        </div>
      ) : null}
    </div>
  )
}
