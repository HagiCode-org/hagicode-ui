import { useMemo, type ComponentProps } from 'react'
import { X } from 'lucide-react'
import { useUiText } from '../ui-text.js'
import { cn } from '../utils.js'

export type ToolTallyStatus = 'completed' | 'failed' | 'running'

export interface ToolTallySummary {
  count: number
  statusDistribution: Record<ToolTallyStatus, number>
}

/** Most ticks one tally draws; larger runs are scaled down, every status that occurs keeping at least one. */
const MAX_TICKS = 12
const TICK_STAGGER_MS = 20

const TICK_ORDER: readonly ToolTallyStatus[] = ['completed', 'failed', 'running']

const TICK_CLASS_NAME: Readonly<Record<ToolTallyStatus, string>> = {
  completed: 'bg-muted-foreground/45',
  failed: 'bg-destructive',
  running: 'bg-primary-text motion-safe:animate-pulse',
}

/** One status per tick, grey for finished, red for failed, accent for running; scaled when the run is long. */
export const buildTallyTicks = (distribution: Record<ToolTallyStatus, number>, maxTicks: number = MAX_TICKS): ToolTallyStatus[] => {
  const total = TICK_ORDER.reduce((sum, status) => sum + distribution[status], 0)
  if (total <= maxTicks) {
    return TICK_ORDER.flatMap((status) => Array<ToolTallyStatus>(distribution[status]).fill(status))
  }

  const present = TICK_ORDER.filter((status) => distribution[status] > 0)
  const shares = present.map((status) => Math.max(1, Math.round((distribution[status] / total) * maxTicks)))
  // Rounding can overshoot the cap; take the surplus from the largest share that can still give one up.
  let surplus = shares.reduce((sum, share) => sum + share, 0) - maxTicks
  while (surplus > 0) {
    const largest = shares.indexOf(Math.max(...shares))
    if (shares[largest]! <= 1) {
      break
    }
    shares[largest] = shares[largest]! - 1
    surplus -= 1
  }

  return present.flatMap((status, index) => Array<ToolTallyStatus>(shares[index]!).fill(status))
}

export interface ToolTallyProps extends Omit<ComponentProps<'div'>, 'children'> {
  summary: ToolTallySummary
  /** Where the tally sits: floated at the end of the entry's first row, or on a row of its own. */
  placement?: 'float' | 'row'
  /** A tile is narrow: it keeps the count and the marks and drops the ticks. */
  compact?: boolean
  /** Prefix of the test ids: `<testId>-badge`, `-count`, `-ticks`, `-status-failed`, `-status-running`. */
  testId?: string
}

/**
 * What the folded tool calls before an entry amounted to, as one ledger-weight mark at the entry's right edge: the call
 * count, one tick per call, and a mark for anything that failed or is still running. It floats, so the first row of the
 * entry narrows beside it instead of the tally covering that row, and it takes no line of its own. Finished calls stay
 * grey, so only trouble and live work carry colour.
 */
export function ToolTally({ summary, placement = 'float', compact = false, testId = 'tool-tally', className, ...props }: ToolTallyProps) {
  const t = useUiText()
  const ticks = useMemo(() => buildTallyTicks(summary.statusDistribution), [summary.statusDistribution])
  const { failed, running } = summary.statusDistribution
  const countLabel = t('chat.toolCalls.callCountAriaLabel', { count: summary.count })

  return (
    <div
      data-testid={`${testId}-badge`}
      {...props}
      className={cn(
        'flex h-5 max-w-full select-none items-center gap-1.5 whitespace-nowrap border-r border-border/60 pr-1.5 text-[0.6875rem] leading-4 text-muted-foreground',
        // `mb-0` beats the parent's `space-y` gap, which would otherwise make the float taller than its row.
        placement === 'float' ? 'float-right mb-0 ml-2' : 'ml-auto w-fit',
        className,
      )}
    >
      <span data-testid={`${testId}-count`} className="shrink-0 truncate font-medium tabular-nums text-foreground/90">
        {countLabel}
      </span>
      {compact ? null : (
        <span className="flex h-2.5 items-center gap-[3px]" aria-hidden="true" data-testid={`${testId}-ticks`}>
          {ticks.map((status, index) => (
            <span
              key={index}
              data-tick={status}
              className={cn('h-2.5 w-[3px] rounded-[1px] animate-in fade-in-0 duration-200 motion-reduce:animate-none', TICK_CLASS_NAME[status])}
              style={{ animationDelay: `${index * TICK_STAGGER_MS}ms`, animationFillMode: 'backwards' }}
            />
          ))}
        </span>
      )}
      {failed > 0 ? (
        <span data-testid={`${testId}-status-failed`} className="inline-flex shrink-0 items-center gap-0.5 text-destructive">
          <X className="size-3" strokeWidth={2.25} aria-hidden="true" />
          <span>
            <span className="sr-only">{t('session.toolStatus.failed')} </span>
            <span className="tabular-nums">{failed}</span>
          </span>
        </span>
      ) : null}
      {running > 0 ? (
        <span data-testid={`${testId}-status-running`} className="inline-flex shrink-0 items-center gap-0.5 text-primary-text">
          <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true">
            <path d="M3.5 2.2v7.6L9.6 6z" fill="currentColor" />
          </svg>
          <span className="sr-only">{t('session.toolStatus.running')}</span>
          <span className="tabular-nums" aria-hidden="true">
            {running}
          </span>
        </span>
      ) : null}
    </div>
  )
}
