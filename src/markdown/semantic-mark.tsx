import React from 'react'

/**
 * A transition, label or disclosure that remarkSemanticEmphasis found in AI-written prose. It only styles text the
 * source already contains, so copy, the plain-text view and annotation offsets read the same characters.
 */

export interface SemanticMarkProps {
  children?: React.ReactNode
  'data-sem-level'?: string
  'data-sem-kind'?: string
}

export const SemanticMark: React.FC<SemanticMarkProps> = ({ children, 'data-sem-level': level, 'data-sem-kind': kind }) => (
  <span className="sem-mark" data-sem-level={level} data-sem-kind={kind}>
    {children}
  </span>
)

/** react-markdown component entry for the `sem-mark` element that remarkSemanticEmphasis emits. */
export const SEMANTIC_MARK_COMPONENTS = {
  'sem-mark': SemanticMark,
}
