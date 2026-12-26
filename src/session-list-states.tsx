import { memo, type ReactNode } from 'react'
import { AlertCircle } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from './alert.js'
import { Button } from './button.js'

export interface SessionListEmptyStateProps {
  title?: ReactNode
  description?: ReactNode
  actionLabel?: ReactNode
  actionIcon?: ReactNode
  /** Without it no button shows. */
  onAction?: () => void
}

/**
 * A narrow list that loaded and holds nothing: two lines and at most one small button. `ActionEmptyState` is the larger
 * panel with an icon tile, for a page or a gallery.
 */
export const SessionListEmptyState = memo(function SessionListEmptyState({
  title = 'No sessions yet',
  description = 'Sessions you start show up here.',
  actionLabel = 'Start a conversation',
  actionIcon,
  onAction,
}: SessionListEmptyStateProps) {
  return (
    <div data-testid="session-list-empty" className="rounded-2xl border border-dashed border-border/80 bg-muted/35 px-4 text-center text-muted-foreground py-4">
      <p className="text-sm font-medium text-foreground">{title}</p>
      <p className="mt-1 text-xs leading-5">{description}</p>
      {onAction ? (
        <Button type="button" size="sm" className="mt-3" onClick={onAction} data-testid="session-list-empty-create">
          {actionIcon}
          {actionLabel}
        </Button>
      ) : null}
    </div>
  )
})

export interface SessionListErrorStateProps {
  title?: ReactNode
  description?: ReactNode
  /** The message of the failed read, when there is one. */
  error?: string | null
  retryLabel?: ReactNode
  onRetry?: () => void | Promise<void>
  /** `banner` sits above a list that still shows rows; `panel` stands in for the list. */
  variant?: 'panel' | 'banner'
}

/** A list that failed to load, with the reason and a retry. */
export const SessionListErrorState = memo(function SessionListErrorState({
  title = 'Failed to load sessions',
  description = 'Check your connection and try refreshing again.',
  error,
  retryLabel = 'Retry',
  onRetry,
  variant = 'panel',
}: SessionListErrorStateProps) {
  return (
    <Alert variant="destructive" className={variant === 'banner' ? 'border-destructive/40' : 'border-destructive/40 py-4'}>
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription className="space-y-3">
        <p>{description}</p>
        {error ? <p className="break-words text-xs text-destructive">{error}</p> : null}
        {onRetry ? (
          <div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="border-destructive/30 bg-background/80 text-foreground hover:bg-background"
              onClick={() => {
                void onRetry()
              }}
            >
              {retryLabel}
            </Button>
          </div>
        ) : null}
      </AlertDescription>
    </Alert>
  )
})
