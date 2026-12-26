import React, { useState } from 'react'
import { cn } from '../utils.js'

interface ToolCallImageThumbnailProps {
  image: { src: string }
  alt: string
  /** Shorter frame for the one-line compact cards */
  compact?: boolean
  className?: string
}

/**
 * The image a tool call returned, inside its summary card.
 *
 * The frame has a fixed height, so the card keeps its size whether or not the image has decoded yet, and the
 * whole card (a button) still opens the detail view. Renders nothing when the browser cannot decode the data.
 */
export const ToolCallImageThumbnail: React.FC<ToolCallImageThumbnailProps> = ({ image, alt, compact = false, className }) => {
  const [failedSrc, setFailedSrc] = useState<string>()

  if (failedSrc === image.src) {
    return null
  }

  return (
    <span className={cn('flex w-full items-center justify-center overflow-hidden rounded-lg border border-border/60 bg-muted/40', compact ? 'h-24' : 'h-48', className)}>
      <img src={image.src} alt={alt} decoding="async" draggable={false} className="max-h-full max-w-full object-contain" onError={() => setFailedSrc(image.src)} />
    </span>
  )
}
