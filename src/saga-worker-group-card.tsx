import { motion, useReducedMotion } from 'framer-motion'
import { useId, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react'
import { Badge } from './badge.js'
import { Checkbox } from './checkbox.js'
import { RunningBorderHighlight } from './running-border-highlight.js'
import { SagaProgressMeter, sagaProgressLabels, type SagaProgressLabels } from './saga-progress-meter.js'
import { SagaStateChip, sagaStateLabels, type SagaStateKey } from './saga-state-chip.js'
import { SESSION_BUCKET_TONE, type SessionBucket } from './session-bucket.js'
import { cn } from './utils.js'

export type SagaSelectionState = 'none' | 'partial' | 'all'

export interface SagaWorkerGroupCardLabels {
  /** Accessible name of the card. */
  group: (sagaId: string) => string
  select: (sagaId: string) => string
  total: (count: number) => string
  /** Hidden text after an archived count. */
  archived: string
  current: string
  state: (state: SagaStateKey) => string
  progress: SagaProgressLabels
}

export const sagaWorkerGroupCardLabels: SagaWorkerGroupCardLabels = {
  group: (sagaId) => `Saga Workers ${sagaId}`,
  select: (sagaId) => `Select Workers of Saga ${sagaId}`,
  total: (count) => `${count} Workers`,
  archived: 'Archived',
  current: 'Open session is in this Saga',
  state: (state) => sagaStateLabels[state],
  progress: sagaProgressLabels,
}

export interface SagaWorkerGroupCardProps {
  sagaId: string
  /** The Saga's goal as shown. Without one the ID names the card. */
  goal?: string
  /** The last recorded item counts. */
  items?: { done: number; total: number; blocked: number }
  /** The recorded state, when it says more than the buckets do. */
  recordedState?: SagaStateKey
  /** Number of Workers. */
  total: number
  /** Workers per bucket, in the order to show. Empty buckets are left out. */
  buckets: Array<{ bucket: SessionBucket; count: number; label: string }>
  /** The orchestrator's bucket and its chip text. */
  master?: { bucket: SessionBucket; label: string }
  /** Keys of the sessions whose avatars are stacked, first on top. */
  stack?: string[]
  renderAvatar: (key: string, props: { size: number; className: string; style: CSSProperties }) => ReactNode
  projectName?: string
  projectAvatar?: ReactNode
  /** The latest activity, at the end of the head row. */
  time?: ReactNode
  /** A click opens the group, or toggles it in selection mode. Without it the card is not a button. */
  onOpen?: () => void
  /** Set when the open session belongs to this group. */
  isCurrent?: boolean
  isSelectionMode?: boolean
  selectionState?: SagaSelectionState
  onToggleSelection?: () => void
  /** The denser sidebar form: no head row. */
  compact?: boolean
  labels?: SagaWorkerGroupCardLabels
}

/**
 * A bucket count that pulses once when it changes. The pulse is one 180 ms rise that then rests; reduced motion shows the
 * number as it is.
 */
function BucketCount({ value }: { value: number }) {
  const reducedMotion = useReducedMotion()

  return (
    <motion.span
      key={value}
      className="inline-block tabular-nums"
      initial={reducedMotion ? false : { opacity: 0, y: -3 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
    >
      {value}
    </motion.span>
  )
}

export function SagaWorkerGroupCard({
  sagaId,
  goal,
  items,
  recordedState,
  total,
  buckets,
  master,
  stack = [],
  renderAvatar,
  projectName,
  projectAvatar,
  time,
  onOpen,
  isCurrent = false,
  isSelectionMode = false,
  selectionState = 'none',
  onToggleSelection,
  compact = false,
  labels = sagaWorkerGroupCardLabels,
}: SagaWorkerGroupCardProps) {
  const nonEmptyBuckets = buckets.filter(({ count }) => count > 0)
  const summary = [master?.label, ...nonEmptyBuckets.map(({ label, count }) => `${label} ${count}`)].filter(Boolean).join(' · ')
  const interactive = onOpen !== undefined
  const isRunning = master?.bucket === 'running' || nonEmptyBuckets.some(({ bucket }) => bucket === 'running')
  const avatarSize = compact ? 20 : 24
  const summaryId = useId()

  const handleActivate = (event: MouseEvent | KeyboardEvent) => {
    if (!onOpen) {
      return
    }
    event.preventDefault()
    onOpen()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      handleActivate(event)
    }
  }

  return (
    // The offset plate under the card reads as the edge of a stack, so the group is not mistaken for one session.
    <div className="relative min-w-0">
      <RunningBorderHighlight isActive={isRunning}>
        <div
          role={interactive ? 'button' : 'group'}
          tabIndex={interactive ? 0 : undefined}
          data-session-list-item={interactive ? '' : undefined}
          aria-label={labels.group(sagaId)}
          aria-describedby={summaryId}
          data-testid="saga-worker-group-card"
          data-current={isCurrent ? 'true' : undefined}
          data-running={isRunning ? 'true' : undefined}
          onClick={interactive ? handleActivate : undefined}
          onKeyDown={interactive ? handleKeyDown : undefined}
          className={cn(
            'group relative min-w-0 w-full rounded-md border bg-card p-2.5 text-card-foreground [content-visibility:auto] 3xl:p-3',
            compact && 'p-2 3xl:p-2',
            interactive && 'cursor-pointer hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            isCurrent && 'ring-1 ring-primary/30',
            isSelectionMode && 'grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-3',
          )}
        >
          {isSelectionMode && (
            <div className="row-span-6 flex items-center justify-center" data-session-selection-control="">
              <Checkbox
                checked={selectionState === 'partial' ? 'indeterminate' : selectionState === 'all'}
                aria-label={labels.select(sagaId)}
                onClick={(event) => event.stopPropagation()}
                onDoubleClick={(event) => event.stopPropagation()}
                onCheckedChange={() => onToggleSelection?.()}
              />
            </div>
          )}

          {/* Head row: the Worker count, the project and the latest activity, in the places a session card uses. */}
          {!compact && (
            <div className="mb-1.5 flex h-6 min-w-0 items-center gap-1.5 text-xs text-muted-foreground 3xl:gap-2">
              <Badge variant="outline" className="h-5 shrink-0 py-0 text-xs">
                {labels.total(total)}
              </Badge>
              {projectName && (
                <>
                  {projectAvatar}
                  <span className="min-w-0 truncate text-sm" title={projectName}>
                    {projectName}
                  </span>
                </>
              )}
              {time}
            </div>
          )}

          {/* The goal names the Saga once its files have been read; until then, and without a goal, the ID does. */}
          <div className="min-w-0">
            <h3 className={cn('min-w-0 font-medium leading-tight [overflow-wrap:anywhere]', compact ? 'truncate text-sm' : 'text-base', goal ? !compact && 'line-clamp-2' : 'truncate font-mono')} title={goal ?? sagaId}>
              {goal ?? sagaId}
            </h3>
            {goal && !compact && (
              <p className="mt-0.5 truncate font-mono text-[0.6875rem] leading-4 text-muted-foreground" title={sagaId}>
                {sagaId}
              </p>
            )}
          </div>

          <div id={summaryId} className="min-w-0">
            <span className="sr-only">{[goal, summary].filter(Boolean).join(' · ')}</span>
            {items && <SagaProgressMeter done={items.done} total={items.total} blocked={items.blocked} density="compact" className="mt-1.5" labels={labels.progress} />}
          </div>

          {/* The Worker cats, fanned a little on hover, then a labelled count chip per non-empty bucket. The chip tones match
              the session status badges. */}
          <div className="mt-1.5 flex min-w-0 items-start gap-2 text-xs text-muted-foreground">
            <div aria-hidden="true" className="flex shrink-0 items-center">
              {stack.map((key, index) => (
                <span
                  key={key}
                  className={cn(
                    'relative inline-flex transition-transform duration-200 ease-out motion-reduce:transition-none',
                    'group-hover:[transform:translateX(var(--saga-fan))]',
                    index > 0 && '-ml-2',
                  )}
                  style={
                    {
                      '--saga-fan': `${index * 4}px`,
                      zIndex: stack.length - index,
                    } as CSSProperties
                  }
                >
                  {renderAvatar(key, { size: avatarSize, className: 'rounded-md', style: { boxShadow: '0 0 0 2px var(--card)' } })}
                </span>
              ))}
            </div>
            <ul className="ml-1.5 flex min-w-0 flex-1 flex-wrap items-center gap-1" aria-label={summary}>
              {master && (
                <li data-master-bucket={master.bucket} className={cn('inline-flex h-5 items-center gap-1 rounded-full border px-1.5 text-xs font-medium', SESSION_BUCKET_TONE[master.bucket])}>
                  <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
                  <span>{master.label}</span>
                </li>
              )}
              {nonEmptyBuckets.map(({ bucket, label, count }) => (
                <li
                  key={bucket}
                  data-bucket={bucket}
                  className={cn('inline-flex h-5 items-center justify-center gap-1 rounded-full border px-1.5 text-xs font-medium tabular-nums', SESSION_BUCKET_TONE[bucket])}
                >
                  <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-current" />
                  <span>{label} </span>
                  <BucketCount value={count} />
                  {bucket === 'archived' && <span className="sr-only"> {labels.archived}</span>}
                </li>
              ))}
            </ul>
          </div>

          {(recordedState || (isCurrent && !compact)) && (
            <div className="mt-1.5 flex min-w-0 flex-wrap items-center gap-1.5">
              {recordedState && <SagaStateChip state={recordedState} label={labels.state(recordedState)} />}
              {isCurrent && !compact && <span className="rounded-full bg-primary/15 px-2 py-0.5 text-xs text-primary-text">{labels.current}</span>}
            </div>
          )}
        </div>
      </RunningBorderHighlight>
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-2.5 top-full h-1 rounded-b-md border-x border-b border-border bg-muted/60" />
    </div>
  )
}
