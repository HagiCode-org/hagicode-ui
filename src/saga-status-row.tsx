import { ArrowUpRight, Clock3, FileQuestion, TriangleAlert } from 'lucide-react'
import { useId, type ReactNode } from 'react'
import { Button } from './button.js'
import { ProgressRing } from './progress-ring.js'
import { SagaProgressMeter, sagaProgressLabels, type SagaDensity, type SagaProgressLabels } from './saga-progress-meter.js'
import { SagaStateChip, sagaStateLabels, type SagaStateKey } from './saga-state-chip.js'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.js'
import { cn } from './utils.js'

export interface SagaStatusRowLabels {
  stale: string
  staleDetail: string
  noSnapshot: string
  goalMissing: string
  openSession: string
  openSessionLabel: (sagaId: string) => string
  state: (state: SagaStateKey) => string
  progress: SagaProgressLabels
}

export const sagaStatusRowLabels: SagaStatusRowLabels = {
  stale: 'Snapshot may be stale',
  staleDetail: 'This running snapshot has not updated for more than 90 seconds. It may be stopped or waiting.',
  noSnapshot: 'No runtime snapshot yet',
  goalMissing: 'No goal recorded',
  openSession: 'Open session',
  openSessionLabel: (sagaId) => `Open session for Saga ${sagaId}`,
  state: (state) => sagaStateLabels[state],
  progress: sagaProgressLabels,
}

export interface SagaStatusRowProps {
  sagaId: string
  /** Identity of the progress ring, so it enters once per page load. */
  ringKey?: string
  /** A contract with a runtime snapshot, a contract with none yet, or a Saga that could not be read. */
  kind: 'snapshot' | 'no-snapshot' | 'error'
  /** Snapshot rows. */
  state?: SagaStateKey
  /** Snapshot rows. */
  counts?: { done: number; total: number; blocked: number }
  /** The goal as shown; the app adds the ellipsis of a cut goal. Not shown on an error row. */
  goal?: string
  /** The running snapshot has not updated for too long. The app judges it. */
  stale?: boolean
  /** The revision and time line of a full snapshot row, already formatted. */
  revisionText?: string
  /** Why an error row could not be read. */
  errorText?: string
  density?: SagaDensity
  /** A one-time ring for a row asked for from elsewhere. */
  highlighted?: boolean
  /** Makes the row's main part a button. The goal line stays outside, so the tooltip is not nested in it. */
  onChoose?: () => void
  /** Accessible name of the choose button. */
  chooseLabel?: string
  /** Shows an Open session action below the goal. Never on an error row. */
  onOpenSession?: () => void
  labels?: SagaStatusRowLabels
}

/** A focusable wrapper that shows helper copy in a tooltip, so the copy is reachable without a pointer. */
function FocusTip({ content, children, className }: { content: string; children: ReactNode; className?: string }) {
  return (
    <Tooltip delayDuration={200}>
      <TooltipTrigger asChild>
        <div tabIndex={0} className={cn('min-w-0 rounded-sm focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50', className)}>
          {children}
        </div>
      </TooltipTrigger>
      <TooltipContent side="top" align="start" sideOffset={6} className="max-w-[20rem] text-xs leading-relaxed">
        {content}
      </TooltipContent>
    </Tooltip>
  )
}

/**
 * One Saga as a list item, in three shapes by `kind`: a snapshot (state, meter, optional revision), a contract with no
 * snapshot (no chip, no progress), or an unreadable Saga (the reason). It needs `saga-progress.css` and
 * `progress-ring.css`, and sits in a `ul`.
 */
export function SagaStatusRow({
  sagaId,
  ringKey,
  kind,
  state = 'unknown',
  counts,
  goal,
  stale = false,
  revisionText,
  errorText,
  density = 'full',
  highlighted = false,
  onChoose,
  chooseLabel,
  onOpenSession,
  labels = sagaStatusRowLabels,
}: SagaStatusRowProps) {
  const goalId = useId()

  const main = (
    <>
      <div className="flex min-w-0 items-center gap-2">
        {kind === 'error' ? <TriangleAlert className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" /> : null}
        <span className="min-w-0 truncate font-mono text-sm leading-5 text-foreground">{sagaId}</span>
        {kind === 'snapshot' ? <SagaStateChip state={state} label={labels.state(state)} /> : null}
        {stale ? (
          <FocusTip content={labels.staleDetail}>
            <div className="inline-flex shrink-0 items-center gap-1 text-[0.6875rem] leading-4 text-muted-foreground">
              <Clock3 className="h-3 w-3" aria-hidden="true" />
              {labels.stale}
            </div>
          </FocusTip>
        ) : null}
      </div>
      {kind === 'snapshot' && counts ? <SagaProgressMeter done={counts.done} total={counts.total} blocked={counts.blocked} density={density} className="mt-1.5" labels={labels.progress} /> : null}
      {kind === 'no-snapshot' ? (
        <p className="mt-1 flex items-center gap-1.5 text-[0.6875rem] leading-4 text-muted-foreground">
          <FileQuestion className="h-3 w-3 shrink-0" aria-hidden="true" />
          {labels.noSnapshot}
        </p>
      ) : null}
      {kind === 'error' ? <p className="mt-1 text-[0.6875rem] leading-4 text-muted-foreground">{errorText}</p> : null}
      {kind === 'snapshot' && density === 'full' && revisionText ? <p className="mt-1 text-[0.6875rem] leading-4 text-muted-foreground tabular-nums">{revisionText}</p> : null}
    </>
  )

  const ring = kind === 'snapshot' && counts ? <ProgressRing data-testid="saga-progress-ring" done={counts.done} total={counts.total} entryKey={ringKey} className="mt-px" /> : null

  return (
    <li
      data-testid="saga-status-row"
      data-saga-id={sagaId}
      data-saga-kind={kind}
      data-highlighted={highlighted ? 'true' : undefined}
      aria-describedby={goal ? goalId : undefined}
      className={cn(
        'flex min-w-0 flex-col gap-1 rounded-md px-2 py-2',
        // A static ring the app removes after a while; no motion, so reduced motion needs no override.
        highlighted && 'bg-muted/60 ring-2 ring-ring/70',
      )}
    >
      {onChoose ? (
        <button
          type="button"
          data-saga-choose=""
          onClick={onChoose}
          aria-label={chooseLabel}
          className="flex min-w-0 items-start gap-2.5 rounded-md text-left hover:bg-muted focus-visible:bg-muted focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          {ring}
          <span className="flex min-w-0 flex-1 flex-col">{main}</span>
        </button>
      ) : (
        <div className="flex min-w-0 items-start gap-2.5">
          {ring}
          <div className="flex min-w-0 flex-1 flex-col">{main}</div>
        </div>
      )}
      {kind !== 'error' ? (
        goal ? (
          <Tooltip delayDuration={200}>
            <TooltipTrigger asChild>
              <p id={goalId} tabIndex={0} className="line-clamp-2 rounded-sm text-xs leading-4 text-muted-foreground focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50">
                {goal}
              </p>
            </TooltipTrigger>
            <TooltipContent side="top" align="start" sideOffset={6} className="max-w-[20rem] text-xs leading-relaxed">
              {goal}
            </TooltipContent>
          </Tooltip>
        ) : (
          <p id={goalId} className="text-xs leading-4 text-muted-foreground/80">
            {labels.goalMissing}
          </p>
        )
      ) : null}
      {onOpenSession && kind !== 'error' ? (
        <Button type="button" variant="ghost" size="sm" data-saga-open-session="" onClick={onOpenSession} aria-label={labels.openSessionLabel(sagaId)} className="self-start">
          <ArrowUpRight aria-hidden="true" />
          {labels.openSession}
        </Button>
      ) : null}
    </li>
  )
}
