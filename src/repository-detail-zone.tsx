import { GitBranch } from 'lucide-react'
import type { ReactNode } from 'react'
import { Badge } from './badge.js'
import { StandardActionButton, type StandardActionTone } from './standard-action-button.js'

export interface RepositoryDetail {
  /** The name line: the app's link, with its icon. */
  title: ReactNode
  path?: string | null
  branch?: string | null
  /** Whether there are uncommitted changes, which colours the first badge. */
  dirty?: boolean
  dirtyLabel: string
  syncLabel: string
  syncCountLabel?: string | null
  /** One more tag after the status badges. */
  tag?: string | null
}

export interface RepositoryDetailAction {
  key: string
  label: string
  icon?: ReactNode
  tone?: StandardActionTone
  disabled?: boolean
  onClick: () => void
}

export interface RepositoryDetailZoneProps {
  /** The repository shown. Without one, `inline` shows the hint and `popover` draws nothing. */
  repository: RepositoryDetail | null
  actions: readonly RepositoryDetailAction[]
  /** Asks for a repository; also the popover's accessible name. */
  hint?: string
  isLoading?: boolean
  onMouseEnter?: () => void
  onMouseLeave?: () => void
  /** `popover` puts the actions first, on its own surface. */
  variant?: 'inline' | 'popover'
  className?: string
}

/** The details of one repository: name, path, status badges, branch and what can be done with it. */
export function RepositoryDetailZone({ repository, actions, hint = 'Hover a repository to view details', isLoading, onMouseEnter, onMouseLeave, variant = 'inline', className }: RepositoryDetailZoneProps) {
  const popover = variant === 'popover'

  if (!repository) {
    if (popover) {
      return null
    }

    return (
      <div className="flex items-center justify-center flex-1 text-muted-foreground" onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
        <div className="text-center">
          <p className="text-[0.6875rem]">{hint}</p>
        </div>
      </div>
    )
  }

  const metadata = (
    <div className="space-y-1.5 min-w-0" data-testid={popover ? 'repository-detail-metadata' : undefined}>
      <div className="min-w-0">
        {repository.title}
        {repository.path ? (
          <p className="block w-full truncate text-[0.6875rem] text-muted-foreground" title={repository.path} data-testid={popover ? 'repository-detail-path' : undefined}>
            {repository.path}
          </p>
        ) : null}
      </div>

      <div className="flex items-center gap-1">
        <Badge variant={repository.dirty ? 'destructive' : 'outline'} className="text-[0.6875rem] h-4 px-1">
          {repository.dirtyLabel}
        </Badge>
        <Badge variant="secondary" className="text-[0.6875rem] h-4 px-1">
          {repository.syncLabel}
        </Badge>
        {repository.syncCountLabel ? (
          <Badge variant="outline" className="text-[0.6875rem] h-4 px-1">
            {repository.syncCountLabel}
          </Badge>
        ) : null}
        {repository.tag ? (
          <Badge variant="secondary" className="text-[0.6875rem] h-4 px-1">
            {repository.tag}
          </Badge>
        ) : null}
      </div>

      {repository.branch ? (
        <div className="flex items-center gap-1 text-[0.6875rem] min-w-0">
          <GitBranch className="h-3 w-3 text-muted-foreground shrink-0" />
          <span className="font-mono truncate">{repository.branch}</span>
        </div>
      ) : null}
    </div>
  )

  const buttons = (
    <div className="space-y-2" data-testid={popover ? 'repository-detail-actions' : undefined}>
      {actions.map((action) => (
        <StandardActionButton key={action.key} tone={action.tone} onClick={action.onClick} disabled={isLoading || action.disabled} className="w-full" icon={action.icon}>
          {action.label}
        </StandardActionButton>
      ))}
    </div>
  )

  return (
    <div
      className={
        popover
          ? `w-[260px] max-w-[260px] min-w-[220px] max-h-[calc(100vh-32px)] overflow-y-auto ${className || ''}`
          : `flex flex-col flex-1 overflow-y-auto max-w-[220px] w-full ${className || ''}`
      }
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      data-testid={popover ? 'repository-detail-popover' : undefined}
      role={popover ? 'dialog' : undefined}
      aria-label={popover ? hint : undefined}
    >
      <div
        className={
          popover
            ? 'flex flex-col gap-2 rounded-lg border bg-background/95 p-2 shadow-lg ring-1 ring-border/60 backdrop-blur-sm'
            : 'flex flex-col flex-1 overflow-y-auto space-y-2 p-2 bg-muted/30 rounded-md h-full'
        }
      >
        {popover ? (
          <>
            {buttons}
            <div className="border-t border-border/40 pt-1.5">{metadata}</div>
          </>
        ) : (
          <>
            {metadata}
            <div className="pt-1.5 border-t border-border/40">{buttons}</div>
          </>
        )}
      </div>
    </div>
  )
}
