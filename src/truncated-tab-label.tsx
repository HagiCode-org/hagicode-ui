import React, { useRef, useEffect, useState } from 'react'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.js'
import { cn } from './utils.js'

interface TruncatedTabLabelProps {
  /** The full label text to display */
  label: string
  /** Maximum width for the label before truncation (default: 150px) */
  maxWidth?: number
  /** Optional badge count to display alongside the label */
  badge?: number
  /** Additional class names */
  className?: string
}

/**
 * TruncatedTabLabel Component
 *
 * Displays a tab label with text truncation when it exceeds the specified max width.
 * Shows an ellipsis prefix (e.g., "...spec.md") when truncated, and provides a tooltip
 * on hover showing the full label.
 *
 * Features:
 * - Text width calculation to determine if truncation is needed
 * - Ellipsis prefix truncation strategy (shows end of string)
 * - Tooltip component for full label display on hover
 * - Accessibility support with aria-label
 * - Works with keyboard focus (not just hover)
 */
export const TruncatedTabLabel: React.FC<TruncatedTabLabelProps> = ({ label, maxWidth = 150, badge, className }) => {
  const textRef = useRef<HTMLSpanElement>(null)
  const [isTruncated, setIsTruncated] = useState(false)
  const [displayText, setDisplayText] = useState(label)

  // Calculate if truncation is needed
  useEffect(() => {
    if (!textRef.current) return

    const textWidth = textRef.current.scrollWidth
    const availableWidth = maxWidth - 20 // Reserve 20px for badge/padding

    if (textWidth > availableWidth) {
      setIsTruncated(true)
      // Truncate to show end of string with ellipsis prefix
      // Keep about 20-25 characters depending on width
      const avgCharWidth = textWidth / label.length
      const visibleChars = Math.floor(availableWidth / avgCharWidth) - 3 // -3 for "..."

      if (visibleChars > 10) {
        // Show the last portion of the string
        setDisplayText('...' + label.slice(-visibleChars))
      } else {
        // Show first part if filename is too long even for tail truncation
        setDisplayText(label.slice(0, Math.floor(availableWidth / avgCharWidth) - 3) + '...')
      }
    } else {
      setIsTruncated(false)
      setDisplayText(label)
    }
  }, [label, maxWidth])

  const labelContent = (
    <span className="inline-flex items-center gap-1">
      <span ref={textRef} className={cn('truncate', className)} style={{ maxWidth: `${maxWidth}px` }}>
        {displayText}
      </span>
      {badge !== undefined && badge > 0 && <span className="h-5 min-w-[20px] px-1 text-xs flex items-center justify-center bg-primary/10 rounded">{badge}</span>}
    </span>
  )

  // Only show tooltip if text is truncated
  if (isTruncated) {
    return (
      <Tooltip delayDuration={200}>
        <TooltipTrigger asChild>
          <span className="inline-flex items-center gap-1 cursor-pointer" aria-label={label}>
            {labelContent}
          </span>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-xs">
          <p>{label}</p>
        </TooltipContent>
      </Tooltip>
    )
  }

  return <>{labelContent}</>
}
