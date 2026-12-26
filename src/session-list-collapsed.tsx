import { memo, type MouseEvent, type ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { Button } from './button.js'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './tooltip.js'
import { cn } from './utils.js'

export interface CollapsedSessionItem {
  id: string
  /** The accessible name, including whatever state the app wants read out. */
  ariaLabel: string
  isActive: boolean
  isRunning?: boolean
  isRecentlyCompleted?: boolean
  /** Rings the icon of a session that is not the active one. */
  color?: string
  /** The 20px icon in the circle. */
  icon: ReactNode
  /** The tooltip: the title with an optional mark, then up to two quiet lines. */
  title: ReactNode
  titleMark?: ReactNode
  meta?: ReactNode
  description?: ReactNode
}

export interface SessionListCollapsedProps {
  items: readonly CollapsedSessionItem[]
  expandLabel?: string
  onExpand: () => void
  onSelect: (id: string) => void
  onContextMenu?: (event: MouseEvent, id: string) => void
}

/**
 * A session list folded to a rail of round icons. The outer ring says running, just completed or active, in that order
 * of priority; the inner circle takes the session's colour unless it is the active one.
 */
export const SessionListCollapsed = memo(function SessionListCollapsed({ items, expandLabel = 'Expand list', onExpand, onSelect, onContextMenu }: SessionListCollapsedProps) {
  return (
    <div className="flex min-h-0 w-12 flex-col items-center border-r bg-card py-4">
      {/* Expand button */}
      <Button variant="ghost" size="icon" onClick={onExpand} aria-label={expandLabel} className="mb-4" title={expandLabel}>
        <ChevronRight className="h-4 w-4" />
      </Button>

      {/* Session icons */}
      <TooltipProvider>
        <div className="min-h-0 w-full flex-1 overflow-y-auto overflow-x-visible scrollbar-hide">
          <div className="flex flex-col items-center gap-3 px-1 py-1">
            {items.map((item) => {
              const ringStyle = item.isRunning
                ? { boxShadow: '0 0 0 2px var(--status-success)' }
                : item.isRecentlyCompleted
                  ? { boxShadow: '0 0 0 2px var(--ai-queued)' }
                  : item.isActive
                    ? { boxShadow: '0 0 0 2px var(--primary)' }
                    : undefined

              return (
                <Tooltip key={item.id}>
                  <TooltipTrigger asChild>
                    <div className="relative">
                      <button
                        onClick={() => onSelect(item.id)}
                        onContextMenu={(event) => onContextMenu?.(event, item.id)}
                        type="button"
                        className={cn(
                          'relative flex h-9 w-9 items-center justify-center rounded-full transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary',
                          item.isActive ? 'bg-transparent scale-110 shadow-lg' : 'hover:scale-105',
                        )}
                        style={ringStyle}
                        aria-label={item.ariaLabel}
                        aria-pressed={item.isActive}
                      >
                        <div className={cn('absolute inset-0 rounded-full transition-all duration-200', item.isActive && 'bg-gradient-to-br from-primary/20 to-primary/40 shadow-inner')} />
                        <div
                          className={cn(
                            'relative flex h-8 w-8 items-center justify-center rounded-full border-2 border-transparent transition-all duration-200',
                            item.isActive ? 'border-primary shadow-lg scale-110' : 'hover:border-muted-foreground/20',
                          )}
                          style={!item.isActive && item.color ? { borderColor: item.color } : undefined}
                        >
                          {item.icon}
                        </div>
                        {item.isActive && <div className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-background bg-primary shadow-sm" />}
                      </button>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent side="right" className="max-w-xs">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium">{item.title}</p>
                        {item.titleMark}
                      </div>
                      {item.meta ? <p className="text-xs text-muted-foreground">{item.meta}</p> : null}
                      {item.description ? <p className="text-xs text-muted-foreground line-clamp-2">{item.description}</p> : null}
                    </div>
                  </TooltipContent>
                </Tooltip>
              )
            })}
          </div>
        </div>
      </TooltipProvider>
    </div>
  )
})
