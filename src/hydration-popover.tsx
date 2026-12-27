import { memo } from 'react'
import { Clock, Droplet } from 'lucide-react'
import { Badge } from './badge.js'

export interface HydrationPopoverLabels {
  title: string
  preview: string
  timeLeft: string
  soon: string
  countdown: (minutes: number, seconds: number) => string
  disabled: string
  nextReminder: string
  today: string
  completed: string
  target: string
}

const DEFAULT_LABELS: HydrationPopoverLabels = {
  title: 'Break Reminder',
  preview: 'Current Preview',
  timeLeft: 'Time Left',
  soon: 'Coming soon',
  countdown: (minutes, seconds) => `${minutes} min ${seconds} sec`,
  disabled: 'Disabled',
  nextReminder: 'Next Reminder',
  today: "Today's Rhythm",
  completed: 'Completed',
  target: 'Goal',
}

export interface HydrationPopoverProps {
  minutes: number
  seconds: number
  todayCount: number
  targetCups?: number
  isSoon?: boolean
  /** ISO time of the next reminder; nothing or an unreadable value reads as disabled. */
  nextReminderTime?: string | null
  /** Formats the next reminder time. */
  locale?: string
  themeName: string
  previewMessage: string
  previewBody: string
  labels?: Partial<HydrationPopoverLabels>
}

function formatReminderTime(value: string | null | undefined, locale: string | undefined, disabled: string): string {
  if (!value) return disabled
  try {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return disabled
    return date.toLocaleString(locale, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' })
  } catch {
    return disabled
  }
}

/** The read-only status card of a break reminder. It holds no action, so none hides in a tooltip. */
export const HydrationPopover = memo(function HydrationPopover({
  minutes,
  seconds,
  todayCount,
  targetCups = 8,
  isSoon = false,
  nextReminderTime,
  locale,
  themeName,
  previewMessage,
  previewBody,
  labels,
}: HydrationPopoverProps) {
  const text = { ...DEFAULT_LABELS, ...labels }

  return (
    <div className="w-72 p-4">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Droplet className="h-4 w-4" style={{ color: 'var(--status-info)' }} aria-hidden="true" />
          <h3 className="text-sm font-semibold text-foreground">{text.title}</h3>
        </div>
        <Badge variant="outline">{themeName}</Badge>
      </div>

      <div className="mb-4 rounded-xl border border-border/70 bg-muted/30 p-3">
        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">{text.preview}</p>
        <p className="text-sm font-medium text-foreground">{previewMessage}</p>
        <p className="mt-1 text-sm text-muted-foreground">{previewBody}</p>
      </div>

      <div className="mb-3">
        <p className="mb-2 text-xs text-muted-foreground">
          <Clock className="mr-1 inline h-3 w-3" aria-hidden="true" />
          {text.timeLeft}
        </p>
        <div className="rounded-lg bg-muted p-3">
          <p className="text-center text-2xl font-semibold tabular-nums text-foreground">{isSoon ? text.soon : text.countdown(minutes, seconds)}</p>
        </div>
      </div>

      <div className="mb-4">
        <p className="mb-2 text-xs text-muted-foreground">{text.nextReminder}</p>
        <div className="rounded-lg bg-muted p-3">
          <p className="text-center text-sm font-medium text-foreground">{formatReminderTime(nextReminderTime, locale, text.disabled)}</p>
        </div>
      </div>

      <div className="mb-4">
        <p className="mb-2 text-xs text-muted-foreground">{text.today}</p>
        <div className="rounded-lg bg-muted p-3">
          <div className="flex items-center justify-between">
            <div className="text-center">
              <p className="text-lg font-semibold tabular-nums" style={{ color: 'var(--status-info)' }}>
                {todayCount}
              </p>
              <p className="text-xs text-muted-foreground">{text.completed}</p>
            </div>
            <span className="text-muted-foreground" aria-hidden="true">
              /
            </span>
            <div className="text-center">
              <p className="text-lg font-semibold tabular-nums text-foreground">{targetCups}</p>
              <p className="text-xs text-muted-foreground">{text.target}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
})
