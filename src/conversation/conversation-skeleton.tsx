import React from 'react'

/** A conversation while its history loads: header, four messages and the composer. */
export const ConversationSkeleton: React.FC = () => {
  return (
    <div className="flex flex-col h-full bg-background">
      {/* Header Skeleton */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 bg-muted rounded animate-pulse" />
          <div className="h-5 w-32 bg-muted rounded animate-pulse" />
        </div>
        <div className="h-8 w-24 bg-muted rounded animate-pulse" />
      </div>

      {/* Messages Skeleton */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Message 1 */}
        <div className="flex gap-3">
          <div className="w-8 h-8 bg-muted rounded-full flex-shrink-0 animate-pulse" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-24 bg-muted rounded animate-pulse" />
            <div className="h-16 w-full bg-muted/50 rounded-lg animate-pulse" />
          </div>
        </div>

        {/* Message 2 */}
        <div className="flex gap-3 justify-end">
          <div className="flex-1 max-w-[70%] space-y-2">
            <div className="h-16 w-full bg-primary/10 rounded-lg animate-pulse" />
          </div>
        </div>

        {/* Message 3 */}
        <div className="flex gap-3">
          <div className="w-8 h-8 bg-muted rounded-full flex-shrink-0 animate-pulse" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-20 bg-muted rounded animate-pulse" />
            <div className="h-24 w-full bg-muted/50 rounded-lg animate-pulse" />
          </div>
        </div>

        {/* Message 4 */}
        <div className="flex gap-3 justify-end">
          <div className="flex-1 max-w-[70%] space-y-2">
            <div className="h-20 w-full bg-primary/10 rounded-lg animate-pulse" />
          </div>
        </div>
      </div>

      {/* Input Area Skeleton */}
      <div className="border-t border-border p-4">
        <div className="flex gap-2 items-start">
          <div className="flex flex-col gap-2 items-center">
            <div className="h-4 w-12 bg-muted rounded animate-pulse" />
            <div className="w-8 h-8 bg-muted rounded-full animate-pulse" />
          </div>
          <div className="flex-1 h-16 bg-muted/50 rounded-md animate-pulse" />
        </div>
      </div>
    </div>
  )
}
