import type { ComponentProps } from 'react'
import { Clock3 } from 'lucide-react'
import { cn } from './utils.js'

export interface ScheduledMarkerValues {
  count: number
  /** Full local date and time of the earliest waiting message. */
  dateTime: string
  timeZone: string
}

/** The marker's texts. The app passes its own, with its own plural rules. */
export interface ScheduledMarkerLabels {
  label: string
  /** Shown next to the time when more than one message waits. */
  count: (count: number) => string
  tooltip: (values: ScheduledMarkerValues) => string
  ariaLabel: (values: ScheduledMarkerValues) => string
}

const defaultLabels: ScheduledMarkerLabels = {
  label: 'Scheduled',
  count: (count) => `×${count}`,
  tooltip: ({ count, dateTime, timeZone }) =>
    count === 1 ? `Scheduled message at ${dateTime} (${timeZone})` : `Next of ${count} scheduled messages at ${dateTime} (${timeZone})`,
  ariaLabel: ({ count, dateTime, timeZone }) =>
    count === 1 ? `1 scheduled message, due ${dateTime} (${timeZone})` : `${count} scheduled messages, next due ${dateTime} (${timeZone})`,
}

export interface ScheduledMarkerText {
  label: string
  /** Local time of the earliest waiting message: time only on the current local day, with the day otherwise */
  time: string
  /** Set when more than one message waits, otherwise null */
  countText: string | null
  /** Full local date, time and zone of the earliest message */
  tooltip: string
  /** Accessible name: the count, the full local date, time and zone */
  ariaLabel: string
}

export interface ScheduledMarkerInput {
  count: number
  /** UTC due time of the earliest waiting message */
  nextAtUtc?: string | null
  /** The clock for the "today" test; the current time when omitted */
  now?: Date
  /** IANA zone the time is shown in; the browser's zone when omitted */
  timeZone?: string
  /** Locale of the formatted time; the browser's when omitted */
  locale?: string
}

const dayKey = (date: Date, timeZone?: string): string => new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)

/**
 * The marker's text, or null when nothing waits or the due time is not a valid instant. Used by the marker itself and
 * by the entries that extend their accessible name with the same phrase, so both read the same.
 */
export function buildScheduledMarkerText(
  { count, nextAtUtc, now = new Date(), timeZone, locale }: ScheduledMarkerInput,
  labels?: Partial<ScheduledMarkerLabels>,
): ScheduledMarkerText | null {
  if (count <= 0 || !nextAtUtc) {
    return null
  }
  const due = new Date(nextAtUtc)
  if (Number.isNaN(due.getTime())) {
    return null
  }

  const isToday = dayKey(due, timeZone) === dayKey(now, timeZone)
  const time = new Intl.DateTimeFormat(locale, {
    timeZone,
    hour: '2-digit',
    minute: '2-digit',
    ...(isToday ? {} : { month: 'short', day: 'numeric' }),
  }).format(due)
  const fullDateTime = new Intl.DateTimeFormat(locale, {
    timeZone,
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(due)
  const zone = timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone
  const text = { ...defaultLabels, ...labels }
  const values = { count, dateTime: fullDateTime, timeZone: zone }

  return {
    label: text.label,
    time,
    countText: count > 1 ? text.count(count) : null,
    tooltip: text.tooltip(values),
    ariaLabel: text.ariaLabel(values),
  }
}

export interface ScheduledMessageMarkerProps extends ScheduledMarkerInput, Omit<ComponentProps<'span'>, 'children'> {
  labels?: Partial<ScheduledMarkerLabels>
}

/**
 * Read-only marker for a session with waiting scheduled messages: a clock icon, a short label and the earliest due
 * time, with a count above 1. It is not focusable and does not change the entry it sits in, so it adds no tab stop.
 * Renders nothing when no message waits.
 */
export function ScheduledMessageMarker({ count, nextAtUtc, now, timeZone, locale, labels, className, ...props }: ScheduledMessageMarkerProps) {
  const text = buildScheduledMarkerText({ count, nextAtUtc, now, timeZone, locale }, labels)
  if (!text) {
    return null
  }

  return (
    <span
      role="img"
      aria-label={text.ariaLabel}
      title={text.tooltip}
      data-scheduled-message-marker=""
      className={cn(
        // A grid, so the label column (minmax(0, 1fr)) adds nothing to the marker's minimum width: the label truncates
        // first and the icon, time and count keep their room.
        'grid max-w-full items-center gap-1 text-xs leading-4 text-muted-foreground',
        text.countText ? 'grid-cols-[auto_minmax(0,1fr)_auto_auto]' : 'grid-cols-[auto_minmax(0,1fr)_auto]',
        className,
      )}
      {...props}
    >
      <Clock3 aria-hidden="true" className="size-3.5 shrink-0" />
      <span className="min-w-0 truncate">{text.label}</span>
      <span className="shrink-0 whitespace-nowrap tabular-nums">{text.time}</span>
      {text.countText && <span className="shrink-0 whitespace-nowrap font-medium">{text.countText}</span>}
    </span>
  )
}
