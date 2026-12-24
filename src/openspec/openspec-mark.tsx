import React from 'react'

/**
 * A keyword or label that already exists in the Markdown source, such as `SHALL`, `WHEN`, `Verify:` or a task ID.
 * It only styles text the source already contains; nothing is added to the copied or annotated text.
 */

export interface OpenSpecMarkProps {
  children?: React.ReactNode
  'data-mark'?: string
  'data-keyword'?: string
}

export const OpenSpecMark: React.FC<OpenSpecMarkProps> = ({ children, 'data-mark': mark = 'normative', 'data-keyword': keyword }) => (
  <span className={`os-mark os-mark-${mark}`} data-mark={mark} data-keyword={keyword}>
    {children}
  </span>
)
