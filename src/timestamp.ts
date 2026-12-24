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
