// A formatter is costly to build and a transcript or a wall of tiles formats a time per tool call on every render, so
// each option set builds its formatter once. The default locale does not change while the page is open.
const formatters = new Map<string, Intl.DateTimeFormat>()

const formatWith = (key: string, options: Intl.DateTimeFormatOptions, date: Date): string => {
  let formatter = formatters.get(key)
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(undefined, options)
    formatters.set(key, formatter)
  }
  return formatter.format(date)
}

const TIME_OPTIONS: Intl.DateTimeFormatOptions = { hour: '2-digit', minute: '2-digit', hour12: false }
const MONTH_DAY_TIME_OPTIONS: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }
const FULL_OPTIONS: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }

/**
 * Formats a backend message time in a smart way based on the current time and timezone.
 * Returns null when the input is missing or unparseable so callers show no time
 * instead of "Invalid Date" or a substituted local "now".
 */
export function formatSmartTimestamp(timestamp: string | Date | null | undefined): { display: string; full: string } | null {
  if (timestamp === null || timestamp === undefined || timestamp === '') {
    return null
  }

  const date = typeof timestamp === 'string' ? new Date(timestamp) : timestamp
  if (Number.isNaN(date.getTime())) {
    return null
  }

  const now = new Date()

  // Full timestamp for tooltip (always include date and time)
  const full = formatWith('full', FULL_OPTIONS, date)

  // Check if same day
  const isSameDay = date.toDateString() === now.toDateString()
  if (isSameDay) {
    return {
      display: formatWith('time', TIME_OPTIONS, date),
      full,
    }
  }

  // Check if same year
  const isSameYear = date.getFullYear() === now.getFullYear()
  if (isSameYear) {
    return {
      display: formatWith('monthDayTime', MONTH_DAY_TIME_OPTIONS, date),
      full,
    }
  }

  // Different year - show full date but without seconds
  return {
    display: full,
    full,
  }
}

// Relative and absolute formats in a locale the app names. Invalid input gives the text the app chooses, never "Invalid Date".

const RELATIVE_TIME_UNITS: ReadonlyArray<readonly [Intl.RelativeTimeFormatUnit, number]> = [
  ['year', 365 * 24 * 60 * 60],
  ['month', 30 * 24 * 60 * 60],
  ['week', 7 * 24 * 60 * 60],
  ['day', 24 * 60 * 60],
  ['hour', 60 * 60],
  ['minute', 60],
  ['second', 1],
]

const relativeFormatter = (locale: string, style: Intl.RelativeTimeFormatStyle): Intl.RelativeTimeFormat => {
  try {
    return new Intl.RelativeTimeFormat(locale, { numeric: 'auto', style })
  } catch {
    // An unknown locale tag must not break the UI; fall back to English.
    return new Intl.RelativeTimeFormat('en', { numeric: 'auto', style })
  }
}

export interface RelativeTimeOptions {
  /** The clock the difference is measured from; the current time when omitted. */
  now?: number
  /** `narrow` is the platform's shortest form ("3m ago"), for single-line rows. */
  style?: Intl.RelativeTimeFormatStyle
  /**
   * `second` (the default) counts seconds under a minute and has no weeks. `minute` reads anything under a minute as
   * "now" and counts weeks from seven days up to thirty.
   */
  precision?: 'second' | 'minute'
  /** Returned for a value that is not a date; empty by default. */
  invalidValue?: string
}

/**
 * Localized "2 minutes ago" text from the platform's `Intl` data. Times in the future (clock skew) read as "now".
 */
export function formatRelativeTime(value: string | number | Date, locale: string, { now = Date.now(), style = 'long', precision = 'second', invalidValue = '' }: RelativeTimeOptions = {}): string {
  const target = new Date(value).getTime()
  if (Number.isNaN(target)) {
    return invalidValue
  }

  const coarse = precision === 'minute'
  // Whole seconds elapsed: cut off for `minute`, rounded to the nearest for `second`.
  const elapsed = Math.max(0, coarse ? Math.floor((now - target) / 1000) : -Math.round((target - now) / 1000))
  const formatter = relativeFormatter(locale, style)

  for (const [unit, unitSeconds] of RELATIVE_TIME_UNITS) {
    // Only the `minute` precision counts weeks; from thirty days the month above has already answered.
    if (unit === 'week' && !coarse) continue
    if (unit !== 'second' && elapsed >= unitSeconds) {
      return formatter.format(-Math.floor(elapsed / unitSeconds), unit)
    }
  }

  return formatter.format(coarse || elapsed === 0 ? 0 : -elapsed, 'second')
}

/** `Intl.DateTimeFormat` in the given locale; `invalidValue` for a missing or unparseable timestamp. */
export function formatDateTimeLocalized(
  timestamp: string | null | undefined,
  locale: string,
  { invalidValue = 'Unknown time', ...options }: Intl.DateTimeFormatOptions & { invalidValue?: string } = {},
): string {
  const date = new Date(timestamp ?? '')
  return Number.isNaN(date.getTime()) ? invalidValue : new Intl.DateTimeFormat(locale, options).format(date)
}

/** Year, short month, day, hour and minute. */
export function formatFullDate(timestamp: string, locale: string, invalidValue?: string): string {
  return formatDateTimeLocalized(timestamp, locale, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', invalidValue })
}

export type RecencyUnit = 'second' | 'minute' | 'hour' | 'day' | 'month' | 'year'

const SECOND = 1000
const MINUTE = 60 * SECOND
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
const MONTH = 30 * DAY
const YEAR = 365 * DAY

/** The unit and whole count for an elapsed time in milliseconds. A clock that runs ahead (a negative span) reads as zero seconds. */
export function resolveRecencySpan(elapsedMs: number): { unit: RecencyUnit; value: number } {
  const elapsed = Math.max(0, elapsedMs)
  if (elapsed < MINUTE) return { unit: 'second', value: Math.floor(elapsed / SECOND) }
  if (elapsed < HOUR) return { unit: 'minute', value: Math.floor(elapsed / MINUTE) }
  if (elapsed < DAY) return { unit: 'hour', value: Math.floor(elapsed / HOUR) }
  if (elapsed < MONTH) return { unit: 'day', value: Math.floor(elapsed / DAY) }
  if (elapsed < YEAR) return { unit: 'month', value: Math.floor(elapsed / MONTH) }
  return { unit: 'year', value: Math.floor(elapsed / YEAR) }
}

const recencyFormatters = new Map<string, Intl.NumberFormat>()

function narrowFormatter(locale: string, unit: RecencyUnit): Intl.NumberFormat {
  const key = `${locale}|${unit}`
  let formatter = recencyFormatters.get(key)
  if (!formatter) {
    try {
      formatter = new Intl.NumberFormat(locale, { style: 'unit', unit, unitDisplay: 'narrow' })
    } catch {
      // An unknown language tag falls back to English rather than leaving a row without a time.
      formatter = new Intl.NumberFormat('en', { style: 'unit', unit, unitDisplay: 'narrow' })
    }
    recencyFormatters.set(key, formatter)
  }
  return formatter
}

/**
 * The short span a one-line row shows: the largest whole unit that has passed, with no "about", "less than" or "ago"
 * around it ("5h", "36 Min.", "5小时"). Empty for an unparseable time.
 */
export function formatCompactRecency(timestamp: Date | number | string, locale: string, now: number = Date.now()): string {
  const then = timestamp instanceof Date ? timestamp.getTime() : new Date(timestamp).getTime()
  if (Number.isNaN(then)) return ''
  const { unit, value } = resolveRecencySpan(now - then)
  return narrowFormatter(locale, unit).format(value)
}
