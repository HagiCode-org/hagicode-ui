/**
 * Pure helpers for a file diff: parsing unified diff text, and counting the unchanged lines
 * that sit between hunks. Kept free of React so the rules can be tested on their own.
 */

import { parseDiff, type FileData, type HunkData } from 'react-diff-view'

/** The first file of a unified diff, or null when the text has no hunk to show. */
export function parseFileDiff(diff: string): FileData | null {
  if (diff.trim().length === 0) {
    return null
  }
  try {
    const [file] = parseDiff(diff)
    return file && file.hunks.length > 0 ? file : null
  } catch {
    return null
  }
}

// A hunk that only inserts or deletes has a zero-length side; its header names the line before the change, so the first
// line it covers on that side is the one after it.
const firstOldLine = (hunk: HunkData): number => (hunk.oldLines === 0 ? hunk.oldStart + 1 : hunk.oldStart)
const lastOldLine = (hunk: HunkData): number => firstOldLine(hunk) + hunk.oldLines - 1

/**
 * How many unchanged lines of the old file lie before the hunk at `index`: the lines above the first hunk, or the lines
 * between it and the hunk before. Lines after the last hunk are not counted, because the diff does not know the file's end.
 */
export function hiddenLinesBefore(hunks: readonly HunkData[], index: number): number {
  const hunk = hunks[index]
  if (!hunk) {
    return 0
  }
  const previous = hunks[index - 1]
  const hidden = previous ? firstOldLine(hunk) - lastOldLine(previous) - 1 : firstOldLine(hunk) - 1
  return Math.max(0, hidden)
}
