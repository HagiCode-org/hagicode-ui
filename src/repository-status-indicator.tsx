import { getRepositoryDirtySummary, getRepositoryStatusAriaLabel, getRepositorySyncSummary, repositoryStatusLabels, type RepositoryStatusLabels, type RepositorySyncState } from './repository-status.js'
import { cn } from './utils.js'

export interface RepositoryStatusIndicatorProps {
  hasUncommittedChanges: boolean
  unpushedCommitCount?: number
  trackingBranch?: string
  aheadCount?: number
  behindCount?: number
  /** Omit when unknown. */
  syncState?: RepositorySyncState | null
  className?: string
  /** Replaces the accessible name built from the two summaries. */
  ariaLabel?: string
  showLabels?: boolean
  labels?: RepositoryStatusLabels
}

/** The dirty mark and the sync mark of a repository, side by side, as one image with a spoken name. */
export function RepositoryStatusIndicator({
  hasUncommittedChanges,
  unpushedCommitCount = 0,
  trackingBranch,
  aheadCount = 0,
  behindCount = 0,
  syncState,
  className,
  ariaLabel,
  showLabels = false,
  labels = repositoryStatusLabels,
}: RepositoryStatusIndicatorProps) {
  const repository = { hasUncommittedChanges, unpushedCommitCount, trackingBranch, aheadCount, behindCount, syncState }

  const dirtySummary = getRepositoryDirtySummary(repository, labels)
  const syncSummary = getRepositorySyncSummary(repository, labels)

  return (
    <span className={cn('inline-flex items-center gap-1.5', className)} aria-label={ariaLabel || getRepositoryStatusAriaLabel(repository, labels)} role="img">
      <span className="inline-flex items-center gap-1">
        <span aria-hidden="true" className={cn('text-sm leading-none', dirtySummary.className)}>
          {dirtySummary.symbol}
        </span>
        {showLabels ? <span className={cn('text-xs font-medium', dirtySummary.className)}>{dirtySummary.shortLabel}</span> : null}
      </span>
      <span className="inline-flex items-center gap-1">
        <span aria-hidden="true" className={cn('text-sm leading-none', syncSummary.className)}>
          {showLabels ? syncSummary.symbol : syncSummary.compactText}
        </span>
        {showLabels ? (
          <>
            <span className={cn('text-xs font-medium', syncSummary.className)}>{syncSummary.shortLabel}</span>
            {syncSummary.countLabel ? <span className="text-[0.6875rem] text-muted-foreground">{syncSummary.countLabel}</span> : null}
          </>
        ) : null}
      </span>
    </span>
  )
}

export interface RepositoryStatusUnavailableProps {
  /** Git itself is not installed, so the line asks for an install. */
  gitMissing?: boolean
  className?: string
  labels?: { unavailable: string; gitMissing: string }
}

const unavailableLabels = {
  unavailable: 'Git status unavailable',
  gitMissing: 'Git is not installed on this computer. Install Git to see repository status.',
}

/** The line a Git status panel shows when it has no status. */
export function RepositoryStatusUnavailable({ gitMissing = false, className, labels = unavailableLabels }: RepositoryStatusUnavailableProps) {
  return (
    <p className={className} data-git-missing={gitMissing ? 'true' : undefined}>
      {gitMissing ? labels.gitMissing : labels.unavailable}
    </p>
  )
}
