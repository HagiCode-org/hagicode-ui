import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import { getProgressTier } from './progress-tier.js'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.js'
import { cn } from './utils.js'

export interface ProgressRingProps extends Omit<ComponentProps<'span'>, 'children'> {
  done: number
  total: number
  /** `sm` sits beside a row; `lg` heads the Info tab. */
  size?: 'sm' | 'lg'
  /**
   * Identity of what the ring measures. With it the ring enters once per page load (it fades in and charges from empty),
   * so a list that remounts or scrolls never replays it. Without it the ring never enters.
   */
  entryKey?: string
  /**
   * The accessible figures, for a ring that stands alone: it becomes a focusable `progressbar` named by this text.
   * Without it the ring is decorative.
   */
  label?: string
  /** Shown on hover and keyboard focus. */
  tooltip?: ReactNode
}

interface Cue {
  /** Changes with every cue so the keyed layers remount and replay. */
  id: number
  finished: boolean
  /** The first charge: the spark rides the arc, but no ring leaves the edge. */
  entry?: boolean
}

/** Keys whose ring has already entered in this page load. */
const enteredRings = new Set<string>()
const ENTRY_DELAY_MS = 120

/**
 * The circular share of done items. Without a `label` it is decorative: the segmented meter or the text beside it carries the
 * accessible figures, so the ring is hidden from assistive technology. A check mark marks the finished state, so it never
 * relies on colour alone. Only an increase while the ring is on screen plays a cue; a fall rests.
 */
export function ProgressRing({ done, total, size = 'sm', entryKey, label, tooltip, className, ...props }: ProgressRingProps) {
  const entering = useRef(entryKey !== undefined && !enteredRings.has(entryKey))
  const [armed, setArmed] = useState(!entering.current)
  const [cue, setCue] = useState<Cue | null>(null)
  const previous = useRef({ done, total })

  useEffect(() => {
    if (armed || entryKey === undefined) {
      return undefined
    }
    const timer = setTimeout(() => {
      enteredRings.add(entryKey)
      setArmed(true)
      setCue((current) => ({ id: (current?.id ?? 0) + 1, finished: false, entry: true }))
    }, ENTRY_DELAY_MS)
    return () => clearTimeout(timer)
  }, [armed, entryKey])

  useEffect(() => {
    const before = previous.current
    previous.current = { done, total }
    // A rise before the ring has charged in is part of its entry, not a change on screen.
    if (!armed || before.total <= 0 || total <= 0) {
      return
    }
    if (done / total <= before.done / before.total) {
      return
    }
    const finished = done >= total && before.done < before.total
    setCue((current) => ({ id: (current?.id ?? 0) + 1, finished }))
  }, [armed, done, total])

  const isComplete = total > 0 && done >= total
  const percent = total > 0 ? Math.min(100, (done / total) * 100) : 0
  const shownPercent = armed ? percent : 0
  const stampCheck = isComplete && (cue?.finished === true || cue?.entry === true)

  const accessible =
    label === undefined
      ? ({ 'aria-hidden': true } as const)
      : ({
          role: 'progressbar',
          tabIndex: 0,
          'aria-label': label,
          'aria-valuemin': 0,
          'aria-valuemax': total,
          'aria-valuenow': Math.min(done, total),
          'aria-valuetext': label,
        } as const)

  const ring = (
    <span
      {...accessible}
      data-testid="progress-ring"
      {...props}
      data-tier={getProgressTier({ completed: done, total })}
      data-complete={isComplete || undefined}
      data-enter={entering.current || undefined}
      className={cn(
        'hagi-ring relative inline-flex shrink-0 items-center justify-center rounded-full text-muted-foreground',
        label !== undefined && 'outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
        size === 'lg' ? 'size-11' : 'size-6',
        className,
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="absolute inset-0 size-full -rotate-90">
        <circle cx="12" cy="12" r="9" fill="none" strokeWidth="3" className="stroke-muted" />
        <circle cx="12" cy="12" r="9" fill="none" strokeWidth="3" pathLength={100} strokeDasharray={100} strokeDashoffset={100 - shownPercent} className="hagi-ring__arc" />
      </svg>
      <span aria-hidden="true" className="hagi-ring__head" style={{ transform: `rotate(${shownPercent * 3.6}deg)` }}>
        {cue && (!cue.entry || shownPercent > 0) ? <span key={cue.id} className="hagi-ring__spark" /> : null}
      </span>
      {cue && !cue.entry ? <span key={`pulse-${cue.id}`} aria-hidden="true" className="hagi-ring__pulse" /> : null}
      {cue?.finished && isComplete ? <span key={`late-${cue.id}`} aria-hidden="true" className="hagi-ring__pulse" data-late="true" /> : null}
      {isComplete && armed ? (
        <Check aria-hidden="true" data-stamp={stampCheck ? 'true' : undefined} className={cn('hagi-ring__check shrink-0 text-emerald-800 dark:text-emerald-400', size === 'lg' ? 'size-5' : 'size-3')} strokeWidth={3} />
      ) : null}
    </span>
  )

  if (tooltip === undefined) {
    return ring
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{ring}</TooltipTrigger>
      <TooltipContent>{tooltip}</TooltipContent>
    </Tooltip>
  )
}
