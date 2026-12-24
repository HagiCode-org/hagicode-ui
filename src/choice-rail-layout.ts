/**
 * Pure layout rules for the choice rail (chips + overflow dropdown).
 * Kept free of React and the DOM so the ordering and fitting can be tested without a browser.
 */

export interface RailOrderInput {
  /** Ids of the main list, in the order the dropdown shows them. */
  primaryIds: string[]
  /** Most recent pick first. */
  recentIds?: string[]
  dynamicRecommend: boolean
}

/**
 * The order of the chips. Without dynamic recommendation it is the dropdown's own order.
 * With it, recent picks lead (most recent first) and everything else keeps the dropdown order.
 * The dropdown itself never takes this order.
 */
export function orderRailIds({ primaryIds, recentIds = [], dynamicRecommend }: RailOrderInput): string[] {
  if (!dynamicRecommend) {
    return [...primaryIds]
  }

  const known = new Set<string>(primaryIds)
  const seen = new Set<string>()
  const ordered: string[] = []

  for (const id of recentIds) {
    if (known.has(id) && !seen.has(id)) {
      seen.add(id)
      ordered.push(id)
    }
  }
  for (const id of primaryIds) {
    if (!seen.has(id)) {
      seen.add(id)
      ordered.push(id)
    }
  }

  return ordered
}

/**
 * How many equal-width segments fit in `available` px when each needs at least `minWidth`. The segments then share
 * the room evenly, so the count depends on the width alone, never on how long any label is. At least
 * `minCount` segments always show (default 2), squeezing below `minWidth` and truncating labels if it must, so the
 * group is never a lone button while there is more than one thing to pick.
 */
export const MIN_VISIBLE_SEGMENTS = 2

export function fitRailCount(total: number, available: number, minWidth: number, minCount: number = MIN_VISIBLE_SEGMENTS): number {
  if (total <= 0) {
    return 0
  }
  if (!Number.isFinite(available) || available <= 0 || minWidth <= 0) {
    return total
  }

  return Math.min(total, Math.max(minCount, Math.floor(available / minWidth)))
}

/**
 * The chips to draw. The picked item is always among them: when it falls past the cut it takes the last slot,
 * so the current choice never disappears behind the dropdown.
 */
export function pickVisibleIds(orderedIds: string[], count: number, selectedId: string | null | undefined, selectableIds?: ReadonlySet<string>): string[] {
  const visible = orderedIds.slice(0, count)
  if (!selectedId || visible.includes(selectedId)) {
    return visible
  }
  if (selectableIds && !selectableIds.has(selectedId)) {
    return visible
  }
  if (visible.length === 0) {
    return visible
  }

  return [...visible.slice(0, -1), selectedId]
}

/** Font size of a segment label (`text-sm`), in rem. */
const LABEL_FONT_REM = 0.875
/** Room a segment keeps besides its label: 0.625rem padding each side, and the leading icon (1.25rem) with its 0.5rem gap. */
export const SEGMENT_CHROME_REM = 1.25
export const SEGMENT_LEADING_REM = 1.75

/** Estimated width of one character in em: full-width characters are one em, capitals and digits a little over a half. */
function charWidthEm(char: string): number {
  const code = char.codePointAt(0) ?? 0
  if (code >= 0x2e80) {
    return 1
  }
  if (char === ' ' || char === 'i' || char === 'l' || char === 'j' || char === '.' || char === ',' || char === '-' || char === '_' || char === '/' || char === '…') {
    return 0.4
  }
  if ((code >= 65 && code <= 90) || (code >= 48 && code <= 57) || char === 'm' || char === 'w') {
    return 0.65
  }
  return 0.55
}

/** Estimated rendered width of a label, in rem. It decides a width and where to cut a label, so it errs a little wide. */
export function estimateLabelRem(label: string): number {
  let em = 0
  for (const char of label) {
    em += charWidthEm(char)
  }
  return em * LABEL_FONT_REM
}

/**
 * A label that fits `maxRem`, cut in the middle so both its start and its end stay readable. Names that share a
 * prefix (`hagicode-core`, `hagicode-desktop`) then still differ on screen. A label that already fits is returned
 * as it is, and the full text belongs in the title.
 */
export function fitLabelMiddle(label: string, maxRem: number): string {
  if (maxRem <= 0 || estimateLabelRem(label) <= maxRem) {
    return label
  }
  const chars = Array.from(label)
  const budget = maxRem - estimateLabelRem('…')
  if (budget <= 0) {
    return label
  }
  // The tail gets about 40% of the room: the end of a name is usually the part that tells siblings apart.
  const tailBudget = budget * 0.4
  const tail: string[] = []
  let tailUsed = 0
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const width = estimateLabelRem(chars[i])
    if (tailUsed + width > tailBudget) {
      break
    }
    tail.unshift(chars[i])
    tailUsed += width
  }
  const head: string[] = []
  let headUsed = 0
  for (let i = 0; i < chars.length - tail.length; i += 1) {
    const width = estimateLabelRem(chars[i])
    if (headUsed + width + tailUsed > budget) {
      break
    }
    head.push(chars[i])
    headUsed += width
  }
  return `${head.join('')}…${tail.join('')}`
}

export interface SegmentWidthOptions {
  minRem: number
  maxRem: number
  /** Whether each segment draws a leading icon. */
  leading?: boolean
}

/** One width for every segment: the widest of `labels` plus the segment's own padding and icon, kept between min and max. */
export function segmentWidthRem(labels: readonly string[], { minRem, maxRem, leading = false }: SegmentWidthOptions): number {
  const widest = labels.reduce((max, label) => Math.max(max, estimateLabelRem(label)), 0)
  const chrome = SEGMENT_CHROME_REM + (leading ? SEGMENT_LEADING_REM : 0)
  const width = Math.ceil((widest + chrome) * 2) / 2
  return Math.min(maxRem, Math.max(minRem, width))
}
