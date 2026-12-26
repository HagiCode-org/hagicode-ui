import React, { useId, useRef } from 'react'
import { Clock3, CornerDownRight, ListOrdered, Loader2, X } from 'lucide-react'
import { Badge } from '../badge.js'
import { Button } from '../button.js'
import { InlineHelpTooltip } from '../inline-help-tooltip.js'
import { Popover, PopoverContent, PopoverTrigger } from '../popover.js'
import { useUiText } from '../ui-text.js'
import { useQueueCloseUp, useRetainedRows, type QueueRowItem } from './queue-row-motion.js'
import { formatDueTime, formatQueuedTime } from './queue-time.js'

/** One message waiting to be sent, as the list shows it. */
export interface QueuePendingRow {
  content?: string | null
  /** True when the message was queued with editing allowed, false for a chat message. */
  editing: boolean
  /** When it was queued, as an ISO timestamp. */
  queuedAt: string
  onCancel: () => void
  cancelling?: boolean
  onSteer?: () => void
  steering?: boolean
  /** The steer button is off. */
  steerDisabled?: boolean
  /** The message can never be steered; the row says why. */
  steerIneligible?: boolean
}

/** One message that goes out at a set time. */
export interface QueueScheduledRow {
  /** Stable id. A row with an empty id cannot be cancelled. */
  id: string
  content?: string | null
  editing: boolean
  dueAtUtc?: string | null
  onCancel: () => void
  cancelling?: boolean
}

export interface QueuePopoverProps<T> {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The trigger, such as `QueueTrigger`. */
  children: React.ReactElement
  /** How many messages wait to be sent. */
  count: number
  /** The waiting messages with stable keys (`buildQueueRowKeys`). Memoise it. */
  pending: readonly QueueRowItem<T>[]
  /** What a pending row shows. `index` is its place in the list as drawn, rows on their way out included. */
  describePending: (row: T, index: number) => QueuePendingRow
  /** Why a row that just left did so: `cancelled` slides away, anything else rises. */
  getExitKind?: (key: string) => string | undefined
  /** Shows the steer buttons. */
  steerAvailable?: boolean
  scheduled?: readonly QueueScheduledRow[]
}

/**
 * The queue behind its trigger: what is sent next first, then what waits, then what is scheduled. A row that leaves
 * exits once and the rows below close up.
 *
 * Styles: `@hagicode/ui/queue.css`. Text: `UiTextProvider`.
 */
export function QueuePopover<T>({ open, onOpenChange, children, count, pending, describePending, getExitKind, steerAvailable = false, scheduled = [] }: QueuePopoverProps<T>) {
  const t = useUiText()
  const hintId = useId()
  const pendingListRef = useRef<HTMLOListElement>(null)
  const pendingRows = useRetainedRows(pending, open, getExitKind)
  useQueueCloseUp(pendingListRef, pendingRows.map((row) => `${row.key}:${row.phase}`).join('|'))

  const modeBadge = (editing: boolean) => (editing ? <Badge variant="info">{t('chat.queue.edit')}</Badge> : <Badge variant="neutral">{t('chat.queue.chat')}</Badge>)
  const spinner = <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />

  const hasMessages = pendingRows.some((row) => row.phase === 'exit') || (count > 0 && pendingRows.length > 0)
  const hasScheduled = scheduled.length > 0

  // What is about to be sent comes first; scheduled messages follow and never change the pending count or numbering.
  const pendingSection = hasMessages ? (
    <section className="queue-popover__section" data-testid="queue-popover-pending" aria-label={t('chat.queue.pendingGroup')}>
      {hasScheduled ? (
        <h4 className="queue-popover__section-title" data-testid="queue-popover-pending-heading">
          <ListOrdered className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {t('chat.queue.pendingGroup')} ({count})
          </span>
        </h4>
      ) : null}
      <ol className="queue-rail" ref={pendingListRef}>
        {pendingRows.map(({ key, row, phase, exitKind }, index) => {
          const message = describePending(row, index)
          const isFirst = index === 0
          const reasonText = message.steerIneligible ? t('chat.steer.reasonIneligible') : null
          const reasonId = `${hintId}-${index}-reason`
          const steerLabel = reasonText ?? t('chat.steer.queueAction')

          return (
            <li key={key} className="queue-row" data-queue-key={key} data-position={isFirst ? 'next' : 'later'} data-phase={phase} data-exit={exitKind} data-testid="queue-popover-item">
              <span className="queue-row__node" aria-hidden="true" />
              <div className="queue-row__meta">
                <span className="queue-row__position">{isFirst ? t('chat.queue.next') : `#${index + 1}`}</span>
                {modeBadge(message.editing)}
                <span className="queue-row__time">{formatQueuedTime(message.queuedAt, t)}</span>
                <span className="queue-row__actions">
                  {steerAvailable ? (
                    <button
                      type="button"
                      className="queue-row__action"
                      data-tone="steer"
                      onClick={message.onSteer}
                      disabled={message.steerDisabled}
                      title={steerLabel}
                      aria-label={steerLabel}
                      aria-describedby={reasonText ? reasonId : undefined}
                      data-testid="queue-steer-button"
                    >
                      {message.steering ? spinner : <CornerDownRight className="h-4 w-4" aria-hidden="true" />}
                      <span>{t('chat.steer.action')}</span>
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className="queue-row__action"
                    data-tone="cancel"
                    onClick={message.onCancel}
                    disabled={message.cancelling}
                    title={t('chat.queue.cancelMessage')}
                    aria-label={t('chat.queue.cancelMessage')}
                    data-testid="queue-cancel-button"
                  >
                    {message.cancelling ? spinner : <X className="h-4 w-4" aria-hidden="true" />}
                  </button>
                </span>
              </div>
              <p className="queue-row__content" title={message.content ?? undefined}>
                {message.content || t('chat.queue.noContent')}
              </p>
              {steerAvailable && reasonText ? (
                <p className="queue-row__reason" id={reasonId} data-testid="queue-steer-reason">
                  {reasonText}
                </p>
              ) : null}
            </li>
          )
        })}
      </ol>
    </section>
  ) : null

  const scheduledSection = hasScheduled ? (
    <section className="queue-popover__section" data-testid="queue-popover-scheduled" aria-label={t('chat.queue.scheduledGroup')}>
      <h4 className="queue-popover__section-title">
        <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>
          {t('chat.queue.scheduledGroup')} ({scheduled.length})
        </span>
        <span className="queue-popover__section-note">{t('chat.queue.notCountedAsPending')}</span>
      </h4>
      <ol className="queue-rail">
        {scheduled.map((message) => (
          <li key={message.id} className="queue-row" data-position="scheduled" data-testid="queue-popover-scheduled-item">
            <span className="queue-row__node" aria-hidden="true" />
            <div className="queue-row__meta">
              <span className="queue-row__position" data-testid="queue-popover-due">
                <span className="sr-only">{t('chat.queue.scheduledLabel')} </span>
                {formatDueTime(message.dueAtUtc)}
              </span>
              {modeBadge(message.editing)}
              <span className="queue-row__actions">
                <button
                  type="button"
                  className="queue-row__action"
                  data-tone="cancel"
                  onClick={message.onCancel}
                  disabled={message.cancelling || message.id === ''}
                  title={t('chat.queue.cancelScheduled')}
                  aria-label={t('chat.queue.cancelScheduled')}
                >
                  {message.cancelling ? spinner : <X className="h-4 w-4" aria-hidden="true" />}
                </button>
              </span>
            </div>
            <p className="queue-row__content" title={message.content ?? undefined}>
              {message.content || t('chat.queue.noContent')}
            </p>
          </li>
        ))}
      </ol>
    </section>
  ) : null

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{children}</PopoverTrigger>
      <PopoverContent
        className="queue-surface w-[min(24rem,calc(100vw-2rem))] gap-0 rounded-2xl p-0"
        align="end"
        side="top"
        data-testid="queue-popover-content"
        // Focus lands on the list itself, not on the help icon, so the hint tooltip stays closed until it is asked for.
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          ;(event.currentTarget as HTMLElement | null)?.focus()
        }}
      >
        <div className="queue-popover">
          <div className="queue-popover__head">
            <div className="flex min-w-0 items-center gap-1.5">
              <h3 className="text-sm font-semibold">{t('chat.queue.pendingMessages', { count })}</h3>
              <InlineHelpTooltip label={t('chat.queue.dropdownHint')} content={t('chat.queue.dropdownHint')} align="start" />
            </div>
            <Button variant="ghost" size="sm" className="h-8 w-8 rounded-lg p-0" onClick={() => onOpenChange(false)} aria-label={t('common.close')}>
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          </div>

          {!hasMessages && !hasScheduled ? (
            <div className="queue-popover__empty flex items-center justify-center px-4 py-4 text-muted-foreground" data-testid="queue-popover-empty">
              <p className="text-sm">{t('chat.queue.noMessages')}</p>
            </div>
          ) : (
            <div className="queue-popover__body" data-testid="queue-popover-list">
              {pendingSection}
              {scheduledSection}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
