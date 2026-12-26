import * as React from 'react'
import { useReducedMotion } from 'framer-motion'

export interface RunningBorderHighlightProps {
  isActive: boolean
  children: React.ReactNode
  className?: string
}

/**
 * The soft glow of a row whose work is running (`running-border-highlight.css`): a surface wash behind the row that pulses
 * twice when the row becomes running and then rests. With reduced motion it is the still wash only.
 */
export const RunningBorderHighlight = React.memo(function RunningBorderHighlight({ isActive, children, className = '' }: RunningBorderHighlightProps) {
  const prefersReducedMotion = useReducedMotion()

  if (!isActive) {
    return <div className={className}>{children}</div>
  }

  return <div className={`${prefersReducedMotion ? 'hagi-running-highlight--still' : 'hagi-running-highlight'} ${className}`}>{children}</div>
})
