import { Circle, CircleDot } from 'lucide-react'
import { Badge } from './badge.js'
import { getRepositoryChangeMarker, repositoryChangeLabels, type RepositoryChangeLabels } from './repository-status.js'
import { cn } from './utils.js'

export interface RepositoryChangeMarkerProps {
  changed: boolean
  className?: string
  /**
   * `badge` renders the labeled marker (pane header). `dot` renders a compact, text-free indicator for list rows: a red
   * filled circle when changed and a muted hollow circle when clean.
   */
  variant?: 'badge' | 'dot'
  /** Badge variant only: render the label without the leading status icon. */
  hideIcon?: boolean
  labels?: RepositoryChangeLabels
}

/** `changed` or `unchanged`, with an accessible name and `data-change-marker` on both variants. */
export function RepositoryChangeMarker({ changed, className, variant = 'badge', hideIcon = false, labels = repositoryChangeLabels }: RepositoryChangeMarkerProps) {
  const marker = getRepositoryChangeMarker({ hasUncommittedChanges: changed }, labels)

  if (variant === 'dot') {
    return (
      <span
        role="img"
        className={cn('inline-block h-2.5 w-2.5 shrink-0 rounded-full', changed ? 'bg-destructive' : 'border border-muted-foreground/60 bg-transparent', className)}
        data-change-marker={marker.marker}
        aria-label={marker.label}
        title={marker.label}
      />
    )
  }

  return (
    <Badge variant={changed ? 'destructive' : 'success'} className={cn('gap-1', className)} data-change-marker={marker.marker} aria-label={marker.label} title={marker.label}>
      {!hideIcon ? changed ? <CircleDot className="h-3 w-3" aria-hidden="true" data-icon="inline-start" /> : <Circle className="h-3 w-3" aria-hidden="true" data-icon="inline-start" /> : null}
      {marker.label}
    </Badge>
  )
}
