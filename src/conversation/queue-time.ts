import type { UiTranslate } from '../ui-text.js'

/** How long ago a message joined the queue: minutes, then hours, then the date. */
export function formatQueuedTime(timestamp: string, t: UiTranslate, now: number = Date.now()): string {
  const queuedAt = new Date(timestamp)
  const diffMins = Math.floor((now - queuedAt.getTime()) / 60000)

  if (diffMins < 1) {
    return t('chat.queue.justNow')
  }

  if (diffMins < 60) {
    return t('chat.queue.minutesAgo', { count: diffMins })
  }

  const diffHours = Math.floor(diffMins / 60)
  if (diffHours < 24) {
    return t('chat.queue.hoursAgo', { count: diffHours })
  }

  return queuedAt.toLocaleDateString()
}

/** Local due time of a scheduled message, shown in the user's own time zone. */
export function formatDueTime(dueAtUtc?: string | null): string {
  if (!dueAtUtc) {
    return ''
  }
  const due = new Date(dueAtUtc)
  return Number.isNaN(due.getTime()) ? '' : due.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}
