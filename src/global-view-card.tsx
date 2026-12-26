import { List } from 'lucide-react'
import { memo } from 'react'
import { Avatar, AvatarFallback } from './avatar.js'
import { cn } from './utils.js'

export interface GlobalViewCardProps {
  isActive: boolean
  onClick: () => void
  className?: string
  title?: string
  description?: string
}

/**
 * The card at the head of a project list that stands for all projects. It is a focusable list item
 * (`data-project-list-item`) that Enter and Space activate.
 */
export const GlobalViewCard = memo(function GlobalViewCard({ isActive, onClick, className, title, description }: GlobalViewCardProps) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-current={isActive ? 'true' : undefined}
      data-project-list-item=""
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return
        e.preventDefault()
        onClick()
      }}
      onContextMenu={(e) => {
        e.preventDefault()
      }}
      className={cn(
        'group relative w-full min-w-0 p-3 rounded-lg border cursor-pointer transition-all duration-200 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:border-ring',
        isActive
          ? 'bg-linear-to-br from-primary/10 to-primary/15 border-primary/60 shadow-lg shadow-primary/10 -translate-y-px'
          : 'bg-card hover:bg-muted/70 hover:border-muted-foreground/35 hover:shadow-md hover:-translate-y-px border-border',
        className,
      )}
    >
      {isActive && <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-primary/10 via-primary/5 to-transparent pointer-events-none" />}
      <div className="flex items-start gap-3 relative">
        <div className={cn('relative transition-all duration-200', isActive ? 'scale-110' : 'group-hover:scale-105')}>
          <Avatar
            className={cn(
              'h-10 w-10 transition-all duration-200',
              isActive ? 'ring-2 ring-primary/30 ring-offset-2 ring-offset-background' : 'ring-1 ring-border group-hover:ring-muted-foreground/20',
            )}
          >
            <AvatarFallback
              className="text-sm font-semibold transition-all duration-200 flex items-center justify-center text-primary-foreground"
              style={{ backgroundColor: isActive ? 'var(--primary)' : 'var(--ai-queued)' }}
            >
              <List className="h-5 w-5" />
            </AvatarFallback>
          </Avatar>
          {isActive && <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-primary rounded-full border-2 border-background shadow-sm" />}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            <p
              className={cn(
                'min-w-0 font-semibold text-base break-words leading-snug transition-colors duration-200',
                isActive ? 'text-primary-text' : 'text-foreground group-hover:text-primary-text/80',
              )}
            >
              {title ?? 'All Sessions'}
            </p>
          </div>
          <p className="text-xs text-muted-foreground break-words leading-snug mt-0.5">{description ?? 'View sessions from all projects'}</p>
        </div>
      </div>
    </div>
  )
})
