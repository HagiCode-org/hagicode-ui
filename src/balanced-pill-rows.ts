/**
 * Where to break a row of pills so that the rows hold nearly equal counts: the indexes that start a new row, in order.
 * It uses as few rows as the widths allow and never reorders.
 */
export function getPillRowBreaks(widths: readonly number[], availableWidth: number, gap: number): number[] {
  const total = widths.length
  const ends = [0]
  for (const width of widths) {
    ends.push(ends[ends.length - 1] + width + gap)
  }

  for (let rows = 1; rows < total; rows += 1) {
    const minCount = Math.floor(total / rows)
    const failed = new Set<number>()

    function fit(start: number, remainingRows: number, extra: number): number[] | null {
      if (remainingRows === 0) return []
      const state = remainingRows * total + start
      if (failed.has(state)) return null

      // Try the larger row first, but move it later if these labels are too wide.
      for (let larger = Math.min(1, extra); larger >= Number(extra === remainingRows); larger -= 1) {
        const end = start + minCount + larger
        if (ends[end] - ends[start] - gap > availableWidth) continue

        const rest = fit(end, remainingRows - 1, extra - larger)
        if (rest) return end === total ? rest : [end, ...rest]
      }

      failed.add(state)
      return null
    }

    const breaks = fit(0, rows, total % rows)
    if (breaks) return breaks
  }

  return widths.slice(1).map((_, index) => index + 1)
}
