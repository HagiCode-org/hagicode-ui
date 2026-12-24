/**
 * Utility functions for formatting tool results for display
 */

function formatDurationMs(ms: number): string {
  if (ms < 1000) return `${Math.round(ms)}ms`
  if (ms < 60000) return `${(ms / 1000).toFixed(1)}s`
  return `${Math.floor(ms / 60000)}m ${Math.floor((ms % 60000) / 1000)}s`
}

/**
 * Text of a structured result field: strings as they are, objects and arrays as formatted JSON (never
 * `[object Object]`), other values with `String`.
 */
export function formatStructuredValue(value: unknown): string {
  if (typeof value === 'string') {
    return value
  }
  if (value !== null && typeof value === 'object') {
    try {
      return JSON.stringify(value, null, 2) ?? ''
    } catch {
      return ''
    }
  }
  return String(value)
}

/**
 * Format bytes to human-readable file size
 * @param bytes - Number of bytes
 * @returns Formatted string (e.g., "4.2 KB", "1.5 MB")
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B'
  if (!Number.isFinite(bytes) || bytes < 0) return 'Unknown'

  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB', 'PB']
  // Clamp so a size under 1 byte stays in bytes and a size past the last unit still has a real unit.
  const i = Math.min(Math.max(Math.floor(Math.log(bytes) / Math.log(k)), 0), sizes.length - 1)

  return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`
}

/**
 * Format timestamp to readable date/time string
 * @param timestamp - ISO timestamp string or undefined
 * @returns Formatted date string or 'Unknown'
 */
export function formatTimestamp(timestamp: string | undefined): string {
  if (!timestamp) return 'Unknown'
  try {
    const date = new Date(timestamp)
    return Number.isNaN(date.getTime()) ? 'Unknown' : date.toLocaleString()
  } catch {
    return 'Unknown'
  }
}

/**
 * Calculate duration between two timestamps
 * @param startTime - Start timestamp string
 * @param endTime - End timestamp string or undefined
 * @returns Formatted duration string (e.g., "1.5s", "450ms")
 */
export function formatDuration(startTime: string, endTime?: string): string {
  if (!startTime) return 'N/A'
  try {
    const start = new Date(startTime).getTime()
    const end = endTime ? new Date(endTime).getTime() : Date.now()
    if (Number.isNaN(start) || Number.isNaN(end)) return 'N/A'
    return formatDurationMs(end - start)
  } catch {
    return 'N/A'
  }
}

/**
 * Truncate text with ellipsis
 * @param text - Text to truncate
 * @param maxLength - Maximum length before truncation
 * @returns Truncated text with ellipsis if needed
 */
export function truncateText(text: string, maxLength: number): string {
  if (!text || text.length <= maxLength) return text
  return text.substring(0, maxLength - 3) + '...'
}

export interface TextPreviewOptions {
  maxLines: number
  headLines?: number
  tailLines?: number
  omissionMarker?: string
}

export interface TextPreviewResult {
  text: string
  isTruncated: boolean
  lineCount: number
}

/**
 * Create a chat-friendly text preview that limits line count only.
 * When the line limit is exceeded, it preserves the first and last few lines.
 */
export function createTextPreview(text: string, options: TextPreviewOptions): TextPreviewResult {
  if (!text) {
    return {
      text,
      isTruncated: false,
      lineCount: 0,
    }
  }

  const normalized = text.replace(/\r\n/g, '\n')
  const lines = normalized.split('\n')
  const lineCount = lines.length
  const headLines = options.headLines ?? 3
  const tailLines = options.tailLines ?? 3
  const omissionMarker = options.omissionMarker ?? '...'

  if (lineCount > options.maxLines) {
    return {
      text: [...lines.slice(0, headLines), omissionMarker, ...lines.slice(-tailLines)].join('\n'),
      isTruncated: true,
      lineCount,
    }
  }

  return {
    text: normalized,
    isTruncated: false,
    lineCount,
  }
}

export function countLines(text: string): number {
  if (!text) return 0
  return text.split('\n').length
}

/**
 * Calculate approximate file size from string content
 * @param content - String content
 * @returns Approximate size in bytes (UTF-16)
 */
export function calculateContentSize(content: string): number {
  if (!content) return 0
  // Each character in JS string is 2 bytes (UTF-16)
  return content.length * 2
}
