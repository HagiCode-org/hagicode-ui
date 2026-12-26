/**
 * The status buckets a group of sessions is counted in, and the tone of each. Which bucket a session is in is the app's
 * rule.
 */
export type SessionBucket = 'running' | 'waiting' | 'completed' | 'other' | 'archived'

/** Each bucket takes the tone of the session status it stands for, so its chip reads like the badge on a session card. */
export const SESSION_BUCKET_TONE: Record<SessionBucket, string> = {
  running: 'text-orange-800 dark:text-orange-300 border-orange-700 dark:border-orange-500/80',
  waiting: 'text-amber-800 dark:text-amber-300 border-amber-700 dark:border-amber-500/80',
  completed: 'text-emerald-800 dark:text-emerald-400 border-emerald-700 dark:border-emerald-500/80',
  other: 'text-muted-foreground border-border',
  archived: 'text-gray-600 dark:text-gray-400 border-gray-600 dark:border-gray-400 border-dashed',
}

/**
 * The tone of a status dot; the word beside it carries the same meaning. The app defines `--theme-running-color` and may
 * animate `command-running-dot`.
 */
export const SESSION_BUCKET_DOT_TONE: Record<SessionBucket, string> = {
  running: 'bg-[var(--theme-running-color)] command-running-dot',
  waiting: 'bg-[var(--status-warning)]',
  completed: 'bg-[var(--status-success)]',
  other: 'bg-[var(--status-info)]',
  archived: 'border border-muted-foreground bg-transparent',
}
