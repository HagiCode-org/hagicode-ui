import React from 'react'
import { Skeleton } from './skeleton.js'

export interface FileContentSkeletonProps {
  lineCount?: number
  hasHeader?: boolean
  /** Accessible name of the loading region. */
  label?: string
}

/** A file while it loads: header, status bar, numbered lines and the field under them. */
export const FileContentSkeleton: React.FC<FileContentSkeletonProps> = ({ lineCount = 15, hasHeader = true, label = 'Loading file content' }) => {
  return (
    <div className="flex flex-col h-full" role="status" aria-live="polite" aria-busy="true" aria-label={label}>
      {/* Header Skeleton */}
      {hasHeader && (
        <div className="px-4 py-2 bg-muted border-b border-border">
          <div className="flex items-center justify-between">
            <Skeleton className="h-5 w-48" />
            <div className="flex items-center gap-2">
              <Skeleton className="h-6 w-16" />
              <Skeleton className="h-6 w-20" />
            </div>
          </div>
        </div>
      )}

      {/* Status Bar Skeleton */}
      <div className="px-4 py-2 bg-muted border-b border-border">
        <div className="flex items-center justify-between">
          <Skeleton className="h-4 w-32" />
          <div className="flex items-center gap-2">
            <Skeleton className="h-8 w-8" />
            <Skeleton className="h-8 w-8" />
          </div>
        </div>
      </div>

      {/* Content Area Skeleton */}
      <div className="flex-1 overflow-hidden">
        <div className="p-4 space-y-2">
          {Array.from({ length: lineCount }).map((_, index) => {
            // Vary line widths for more realistic appearance
            const widthClass = index % 3 === 0 ? 'w-3/4' : index % 3 === 1 ? 'w-full' : 'w-5/6'
            return (
              <div key={`skeleton-line-${index}`} className="flex items-center gap-2">
                {/* Line number */}
                <Skeleton className="h-4 w-8 flex-shrink-0" />
                {/* Line content */}
                <Skeleton className={`h-4 ${widthClass}`} />
              </div>
            )
          })}
        </div>
      </div>

      {/* Fixed Annotation Section Skeleton */}
      <div className="border-t border-border p-4">
        <Skeleton className="h-6 w-full mb-2" />
        <Skeleton className="h-20 w-full" />
      </div>
    </div>
  )
}
