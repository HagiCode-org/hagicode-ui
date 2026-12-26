import React from 'react'

export interface MessageListSkeletonProps {
  count?: number
  showInput?: boolean
  showHeader?: boolean
  /** Accessible name of the loading region. */
  label?: string
}

// Spelled out so Tailwind finds them.
const BLOCK_HEIGHTS = ['h-12', 'h-20', 'h-28']

/** A conversation's message list while it loads: header, alternating messages and the composer. */
export const MessageListSkeleton: React.FC<MessageListSkeletonProps> = ({ count = 4, showInput = true, showHeader = true, label = 'Loading conversation' }) => {
  return (
    <div className="flex flex-col h-full bg-background" role="status" aria-live="polite" aria-busy="true" aria-label={label}>
      {/* Header Skeleton */}
      {showHeader && (
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 bg-muted rounded animate-pulse" />
            <div className="h-5 w-32 bg-muted rounded animate-pulse" />
          </div>
          <div className="h-8 w-24 bg-muted rounded animate-pulse" />
        </div>
      )}

      {/* Messages Skeleton */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {Array.from({ length: count }).map((_, index) => (
          <React.Fragment key={`skeleton-msg-${index}`}>
            {/* User message skeleton (left aligned) */}
            {index % 2 === 0 && (
              <div className="flex gap-3">
                <div className="w-8 h-8 bg-muted rounded-full flex-shrink-0 animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-24 bg-muted rounded animate-pulse" />
                  <div className={`${BLOCK_HEIGHTS[index % 3]} w-full bg-muted/50 rounded-lg animate-pulse`} />
                </div>
              </div>
            )}

            {/* AI message skeleton (right aligned) */}
            {index % 2 === 1 && (
              <div className="flex gap-3 justify-end">
                <div className="flex-1 max-w-[70%] space-y-2">
                  <div className={`${BLOCK_HEIGHTS[index % 3]} w-full bg-primary/10 rounded-lg animate-pulse`} />
                </div>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Input Area Skeleton */}
      {showInput && (
        <div className="border-t border-border p-4">
          <div className="flex gap-2 items-start">
            <div className="flex flex-col gap-2 items-center">
              <div className="h-4 w-12 bg-muted rounded animate-pulse" />
              <div className="w-8 h-8 bg-muted rounded-full animate-pulse" />
            </div>
            <div className="flex-1 h-16 bg-muted/50 rounded-md animate-pulse" />
          </div>
        </div>
      )}
    </div>
  )
}
