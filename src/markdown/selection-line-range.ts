export interface SourceLineRange {
  startLine: number
  endLine: number
}

/** Source line range of a rendered block, when the block reports one. */
export interface BlockLineRange {
  start?: number | null
  end?: number | null
}

const isPositiveLine = (value: number | null | undefined): value is number => typeof value === 'number' && Number.isInteger(value) && value > 0

/**
 * Combines the line ranges of the blocks a selection touches into one range: the smallest start and the largest end.
 * Blocks without line data are skipped. Returns null when no block has line data.
 */
export const resolveSelectionLineRange = (blocks: ReadonlyArray<BlockLineRange>): SourceLineRange | null => {
  let startLine: number | null = null
  let endLine: number | null = null

  for (const block of blocks) {
    if (!isPositiveLine(block.start)) {
      continue
    }

    const blockEnd = isPositiveLine(block.end) && block.end >= block.start ? block.end : block.start
    startLine = startLine === null ? block.start : Math.min(startLine, block.start)
    endLine = endLine === null ? blockEnd : Math.max(endLine, blockEnd)
  }

  return startLine === null || endLine === null ? null : { startLine, endLine }
}
