/**
 * What a repository's Git state looks like in words, symbols and colour classes. The app decides the state (it reads the
 * scan result and normalizes the sync state) and passes its own texts as `labels`.
 */

export type RepositorySyncState = 'synced' | 'ahead' | 'behind' | 'diverged' | 'no_upstream'

export interface RepositoryStatusLike {
  hasUncommittedChanges?: boolean | null
  /** One of `RepositorySyncState`; anything else reads as unknown. It is not derived from the counts. */
  syncState?: string | null
  aheadCount?: number | null
  behindCount?: number | null
  /** Stands in for a missing `aheadCount`. */
  unpushedCommitCount?: number | null
  trackingBranch?: string | null
}

export interface RepositoryStatusLabels {
  dirty: string
  uncommittedChanges: string
  clean: string
  workingTreeClean: string
  synced: string
  syncedWith: (branch: string) => string
  ahead: (count: number) => string
  aheadOf: (count: number, branch: string) => string
  behind: (count: number) => string
  behindOf: (count: number, branch: string) => string
  diverged: string
  divergedFrom: (branch: string) => string
  divergedCounts: (ahead: number, behind: number) => string
  noUpstream: string
  noUpstreamLong: string
  unknown: string
}

export const repositoryStatusLabels: RepositoryStatusLabels = {
  dirty: 'dirty',
  uncommittedChanges: 'Uncommitted changes',
  clean: 'Clean',
  workingTreeClean: 'Working tree clean, no uncommitted changes',
  synced: 'Synced',
  syncedWith: (branch) => `Synced with ${branch}`,
  ahead: (count) => `${count} ahead`,
  aheadOf: (count, branch) => `${count} ahead of ${branch}`,
  behind: (count) => `${count} behind`,
  behindOf: (count, branch) => `${count} behind ${branch}`,
  diverged: 'Diverged',
  divergedFrom: (branch) => `Diverged from ${branch}`,
  divergedCounts: (ahead, behind) => `${ahead} ahead · ${behind} behind`,
  noUpstream: 'No upstream',
  noUpstreamLong: 'No tracked upstream branch',
  unknown: 'Sync unknown',
}

/** A commit count as shown: anything that is not a positive number is 0. */
export function repositoryCommitCount(value?: number | null): number {
  return typeof value === 'number' && value > 0 ? value : 0
}

export function getRepositoryDirtySummary(repository: { hasUncommittedChanges?: boolean | null }, labels: Pick<RepositoryStatusLabels, 'dirty' | 'uncommittedChanges' | 'clean' | 'workingTreeClean'> = repositoryStatusLabels) {
  if (repository.hasUncommittedChanges) {
    return {
      symbol: '●',
      shortLabel: labels.dirty,
      longLabel: labels.uncommittedChanges,
      className: 'text-destructive',
    }
  }

  return {
    symbol: '○',
    shortLabel: labels.clean,
    longLabel: labels.workingTreeClean,
    className: 'text-emerald-800 dark:text-emerald-400',
  }
}

export function getRepositorySyncSummary(repository: RepositoryStatusLike, labels: RepositoryStatusLabels = repositoryStatusLabels) {
  const trackingBranch = repository.trackingBranch?.trim() || null
  const aheadCount = repositoryCommitCount(repository.aheadCount ?? repository.unpushedCommitCount)
  const behindCount = repositoryCommitCount(repository.behindCount)
  const state = repository.syncState

  switch (state) {
    case 'synced':
      return {
        state: state as RepositorySyncState,
        symbol: '✓',
        compactText: '✓',
        shortLabel: labels.synced,
        longLabel: trackingBranch ? labels.syncedWith(trackingBranch) : labels.synced,
        countLabel: null,
        className: 'text-emerald-800 dark:text-emerald-400',
      }
    case 'ahead':
      return {
        state: state as RepositorySyncState,
        symbol: '▲',
        compactText: `▲${aheadCount}`,
        shortLabel: labels.ahead(aheadCount),
        longLabel: trackingBranch ? labels.aheadOf(aheadCount, trackingBranch) : labels.ahead(aheadCount),
        countLabel: null,
        className: 'text-amber-800 dark:text-amber-400',
      }
    case 'behind':
      return {
        state: state as RepositorySyncState,
        symbol: '▼',
        compactText: `▼${behindCount}`,
        shortLabel: labels.behind(behindCount),
        longLabel: trackingBranch ? labels.behindOf(behindCount, trackingBranch) : labels.behind(behindCount),
        countLabel: null,
        className: 'text-sky-700 dark:text-sky-400',
      }
    case 'diverged':
      return {
        state: state as RepositorySyncState,
        symbol: '⇅',
        compactText: '⇅',
        shortLabel: labels.diverged,
        longLabel: trackingBranch ? labels.divergedFrom(trackingBranch) : labels.diverged,
        countLabel: labels.divergedCounts(aheadCount, behindCount),
        className: 'text-orange-800 dark:text-orange-400',
      }
    case 'no_upstream':
      return {
        state: state as RepositorySyncState,
        symbol: '⊘',
        compactText: '⊘',
        shortLabel: labels.noUpstream,
        longLabel: labels.noUpstreamLong,
        countLabel: null,
        className: 'text-slate-600 dark:text-slate-400',
      }
    default:
      return {
        state: null,
        symbol: '?',
        compactText: '?',
        shortLabel: labels.unknown,
        longLabel: labels.unknown,
        countLabel: null,
        className: 'text-muted-foreground',
      }
  }
}

/** The dirty and sync long labels as one accessible name. */
export function getRepositoryStatusAriaLabel(repository: RepositoryStatusLike, labels: RepositoryStatusLabels = repositoryStatusLabels): string {
  const dirty = getRepositoryDirtySummary(repository, labels)
  const sync = getRepositorySyncSummary(repository, labels)

  return [dirty.longLabel, sync.countLabel ? `${sync.longLabel} (${sync.countLabel})` : sync.longLabel].filter(Boolean).join(', ')
}

export type RepositoryChangeState = 'changed' | 'unchanged'

export interface RepositoryChangeLabels {
  changed: string
  unchanged: string
}

export const repositoryChangeLabels: RepositoryChangeLabels = { changed: 'Changed', unchanged: 'Unchanged' }

/** The binary change marker of a scan result. A missing flag reads as `unchanged`. */
export function getRepositoryChangeMarker(repository: { hasUncommittedChanges?: boolean | null }, labels: RepositoryChangeLabels = repositoryChangeLabels): { marker: RepositoryChangeState; label: string; className: string } {
  if (repository.hasUncommittedChanges === true) {
    return { marker: 'changed', label: labels.changed, className: 'text-destructive' }
  }

  return { marker: 'unchanged', label: labels.unchanged, className: 'text-emerald-800 dark:text-emerald-400' }
}
