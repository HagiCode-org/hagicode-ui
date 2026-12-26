import { ArrowDown, ArrowUp, Check, GitBranch, HelpCircle, Unplug } from 'lucide-react'
import type { ReactNode } from 'react'
import { getRepositoryDirtySummary, getRepositorySyncSummary, repositoryCommitCount, repositoryStatusLabels, type RepositoryStatusLabels, type RepositoryStatusLike } from './repository-status.js'
import { cn } from './utils.js'

export interface RepositorySyncLaneLabels {
  /** Accessible name of the section. */
  section: string
  local: string
  remote: string
  /** Shown for a missing local branch. */
  noBranch: string
  noRemoteBranch: string
  sync: string
  workingTree: string
  status: RepositoryStatusLabels
}

export const repositorySyncLaneLabels: RepositorySyncLaneLabels = {
  section: 'Status',
  local: 'Local',
  remote: 'Remote',
  noBranch: 'Not set',
  noRemoteBranch: 'No remote branch',
  sync: 'Sync with remote',
  workingTree: 'Working tree',
  status: repositoryStatusLabels,
}

export interface RepositorySyncLaneProps {
  repository: RepositoryStatusLike & { branch?: string | null }
  labels?: RepositorySyncLaneLabels
}

function LaneNode({ caption, branch, empty, filled, testId, children }: { caption: string; branch?: string | null; empty: string; filled: boolean; testId?: string; children?: ReactNode }) {
  return (
    <div className="min-w-0 space-y-1" data-testid={testId}>
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span aria-hidden="true" className={cn('size-2.5 shrink-0 rounded-full border-2 border-foreground', filled && 'bg-foreground')} />
        {caption}
        {children}
      </p>
      <p className="flex min-w-0 items-center gap-1.5 text-sm">
        <GitBranch aria-hidden="true" className="size-3.5 shrink-0 text-muted-foreground" />
        {branch ? <span className="truncate font-mono">{branch}</span> : <span className="text-muted-foreground">{empty}</span>}
      </p>
    </div>
  )
}

/**
 * Where a repository's branch stands against its remote branch: the local branch, the remote branch, and a line between
 * them that carries the ahead and behind counts, with the working tree in words beneath. Its one-time draw-in is in
 * `repository-sync-lane.css`.
 */
export function RepositorySyncLane({ repository, labels = repositorySyncLaneLabels }: RepositorySyncLaneProps) {
  const sync = getRepositorySyncSummary(repository, labels.status)
  const dirty = getRepositoryDirtySummary(repository, labels.status)
  const ahead = repositoryCommitCount(repository.aheadCount ?? repository.unpushedCommitCount)
  const behind = repositoryCommitCount(repository.behindCount)
  const tracking = repository.trackingBranch?.trim() || null
  const detached = sync.state === 'no_upstream'

  const mark = (() => {
    switch (sync.state) {
      case 'synced':
        return [<Check aria-hidden="true" className="size-3.5" key="ok" />]
      case 'ahead':
        return [
          <span className="inline-flex items-center gap-0.5" key="a">
            <ArrowUp aria-hidden="true" className="size-3.5" />
            {ahead}
          </span>,
        ]
      case 'behind':
        return [
          <span className="inline-flex items-center gap-0.5" key="b">
            <ArrowDown aria-hidden="true" className="size-3.5" />
            {behind}
          </span>,
        ]
      case 'diverged':
        return [
          <span className="inline-flex items-center gap-0.5" key="a">
            <ArrowUp aria-hidden="true" className="size-3.5" />
            {ahead}
          </span>,
          <span className="inline-flex items-center gap-0.5" key="b">
            <ArrowDown aria-hidden="true" className="size-3.5" />
            {behind}
          </span>,
        ]
      case 'no_upstream':
        return [<Unplug aria-hidden="true" className="size-3.5" key="none" />]
      default:
        return [<HelpCircle aria-hidden="true" className="size-3.5" key="unknown" />]
    }
  })()

  return (
    <section className="space-y-3 rounded-lg border border-border bg-card p-3" aria-label={labels.section} data-sync-state={sync.state ?? 'unknown'} data-testid="repository-sync-lane">
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(3rem,1fr)_minmax(0,1fr)] items-center gap-3">
        <LaneNode caption={labels.local} branch={repository.branch} empty={labels.noBranch} filled testId="repository-fact-branch" />

        <div aria-hidden="true" className={cn('relative flex h-6 items-center justify-center', sync.className)}>
          <span className={cn('rsl-line absolute inset-x-0 top-1/2 h-0 border-t-2', detached ? 'border-dashed opacity-60' : 'border-current')} />
          <span className="rsl-count relative flex items-center gap-1.5 rounded-full border border-current bg-card px-2 py-0.5 text-xs font-semibold tabular-nums">{mark}</span>
        </div>

        <LaneNode caption={labels.remote} branch={tracking} empty={labels.noRemoteBranch} filled={false} testId="repository-fact-tracking" />
      </div>

      <dl className="grid gap-x-4 gap-y-1 border-t border-border pt-2 text-xs grid-cols-2">
        <div className="flex min-w-0 items-baseline gap-2">
          <dt className="shrink-0 text-muted-foreground">{labels.sync}</dt>
          <dd className={cn('min-w-0 font-medium', sync.className)}>{sync.longLabel}</dd>
        </div>
        <div className="flex min-w-0 items-baseline gap-2">
          <dt className="shrink-0 text-muted-foreground">{labels.workingTree}</dt>
          <dd className="flex min-w-0 items-center gap-1.5 font-medium">
            <span aria-hidden="true" className={cn('size-2 shrink-0 rounded-full bg-current', dirty.className)} />
            {dirty.longLabel}
          </dd>
        </div>
      </dl>
    </section>
  )
}
