import type { FC, ReactNode } from 'react'

/** Source lines of a block in the file, 1-based and inclusive. */
export interface BlockSourceRange {
  start: number
  end?: number
}

/** Source lines of a markdown node, or undefined when the parser gave no position: nothing is guessed. */
export function getNodeSourceRange(node: unknown): BlockSourceRange | undefined {
  const position = (node as { position?: { start?: { line?: number }; end?: { line?: number } } } | undefined)?.position
  const start = position?.start?.line
  if (typeof start !== 'number') {
    return undefined
  }

  const end = position?.end?.line
  return { start, end: typeof end === 'number' ? end : start }
}

interface SourceRangeBlockProps {
  children: ReactNode
  className?: string
  /** Source lines the block was rendered from; read by the quote action. */
  sourceRange?: BlockSourceRange
}

/**
 * Wraps a rendered block and exposes the source lines it came from as `data-source-*` attributes, so `QuoteSelectionAction`
 * can cite them. It only marks the block; it adds no interaction.
 */
export const SourceRangeBlock: FC<SourceRangeBlockProps> = ({ children, className = '', sourceRange }) => (
  <div className={`relative group ${className}`} data-source-start-line={sourceRange?.start} data-source-end-line={sourceRange?.end ?? sourceRange?.start}>
    <div>{children}</div>
  </div>
)
