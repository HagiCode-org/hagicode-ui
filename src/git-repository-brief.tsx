import { useId, type ComponentProps, type ReactNode } from 'react'
import { ArrowDownToLine, ArrowUpFromLine, Bot, ChevronDown, ExternalLink, GitBranch, GitPullRequestArrow, PanelRightOpen, RefreshCw } from 'lucide-react'
import { useAiCommitReadyCueKey } from './ai-commit-ready-cue.js'
import { Badge } from './badge.js'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './dropdown-menu.js'
import { StandardActionButton } from './standard-action-button.js'
import { cn } from './utils.js'

export interface GitRepositoryMessage {
  type: 'success' | 'error'
  text: string
}

export interface GitBatchSummaryResult {
  repositoryPath: string
  repositoryLabel: string
  /** `success`, `skipped` or any other value, which reads as a failure. Shown as it is. */
  status: string
  message?: string
  code?: string
}

export interface GitBatchSummary {
  /** Identifies the operation. */
  operation: string
  operationLabel: string
  targetCount: number
  completedCount: number
  successCount: number
  failedCount: number
  skippedCount: number
  inProgress: boolean
  results: readonly GitBatchSummaryResult[]
}

export interface GitRepositoryBrief {
  /** Identifies the repository, so the ready cue tells a change of selection from a new change. */
  path: string
  label: string
  icon?: ReactNode
  /** The status was not read: the marks give way to a note. */
  statusUnavailable?: boolean
  /** The changed-files mark. */
  marker?: ReactNode
  /** How the branch stands against its upstream. */
  syncText?: string
}

export interface GitRepositoryBriefLabels {
  empty: string
  emptyDescription: string
  statusNotLoaded: string
  refresh: string
  aiCompose: string
  aiComposeMenu: string
  aiComposeNeedsChanges: string
  push: string
  pushing: string
  pull: string
  pulling: string
  rebase: string
  rebasing: string
  openRemote: string
  openDetails: string
  openDetailsOf: (name: string) => string
  remoteBusy: string
  multiSelectDisabled: string
  refreshingSummary: string
  staleNotice: string
  retry: string
  batchTitle: (operation: string) => string
  batchProgress: (completed: number, total: number) => string
  batchCounts: (succeeded: number, failed: number, skipped: number) => string
  batchSucceeded: (count: number) => string
  batchFailed: (count: number) => string
  batchSkipped: (count: number) => string
}

const DEFAULT_LABELS: GitRepositoryBriefLabels = {
  empty: 'Repository summary',
  emptyDescription: 'Select a repository to see its summary.',
  statusNotLoaded: 'Status not loaded',
  refresh: 'Refresh',
  aiCompose: 'Super Commit',
  aiComposeMenu: 'More commit actions',
  aiComposeNeedsChanges: 'There are no changes to commit.',
  push: 'Push',
  pushing: 'Pushing',
  pull: 'Pull',
  pulling: 'Pulling',
  rebase: 'Rebase',
  rebasing: 'Rebasing',
  openRemote: 'Open remote',
  openDetails: 'Details',
  openDetailsOf: (name) => `Open ${name}`,
  remoteBusy: 'A remote operation is running.',
  multiSelectDisabled: 'These actions apply to the repository shown, not to the selection.',
  refreshingSummary: 'Refreshing',
  staleNotice: 'Showing cached Git status; it may be out of date.',
  retry: 'Retry',
  batchTitle: (operation) => `${operation} results`,
  batchProgress: (completed, total) => `${completed} of ${total} done`,
  batchCounts: (succeeded, failed, skipped) => `${succeeded} succeeded, ${failed} failed, ${skipped} skipped`,
  batchSucceeded: (count) => `${count} succeeded`,
  batchFailed: (count) => `${count} failed`,
  batchSkipped: (count) => `${count} skipped`,
}

type AnchorProps = ComponentProps<'button'> & { [key: `data-${string}`]: string | undefined }

export interface GitRepositoryBriefProps {
  repository: GitRepositoryBrief | null
  /** Which repositories the batch selection holds, in words. */
  selectionText: string
  /** More than one repository is selected. */
  multiSelect?: boolean
  onRefresh: () => void
  isLoading?: boolean
  isRefreshing?: boolean
  /** A status has been read, so an error is a note above it instead of the whole body. */
  hasStatus?: boolean
  /** The status shown is a cached one. */
  stale?: boolean
  error?: string | null
  onRetry: () => void
  /** The commit action, when the project offers it. */
  aiCompose?: {
    onClick: () => void
    available: boolean
    processing?: boolean
    /** Says why the action is unavailable: the repository has no changes. */
    needsChanges?: boolean
    /** A second way to start it, behind a menu. */
    alternate?: { label: string; onSelect: () => void }
  }
  onPush: () => void
  onPull: () => void
  onRebase: () => void
  /** The remote operation in flight. */
  activeRemoteOperation?: string | null
  isRebasing?: boolean
  openRemote?: { onClick: () => void; enabled: boolean; disabledReason?: string | null }
  openDetails?: () => void
  batchSummary?: GitBatchSummary | null
  /** The outcome of the last remote operation. */
  statusMessage?: GitRepositoryMessage | null
  labels?: Partial<GitRepositoryBriefLabels>
  /** Attributes of the panel and of its actions, such as guided-tour anchors. */
  sectionProps?: ComponentProps<'section'> & { [key: `data-${string}`]: string | undefined }
  aiComposeProps?: AnchorProps
  pushProps?: AnchorProps
  pullProps?: AnchorProps
  /** Drawn under the actions, such as the changed files. */
  children?: ReactNode
}

function StatusMessage({ message }: { message: GitRepositoryMessage | null | undefined }) {
  if (!message) {
    return null
  }

  return (
    <div
      className={cn(
        'rounded-xl border px-3 py-2 text-sm',
        message.type === 'success' ? 'border-emerald-700 dark:border-emerald-400 bg-emerald-500/10 text-emerald-800 dark:text-emerald-400' : 'border-destructive/30 bg-destructive/10 text-destructive',
      )}
      aria-live="polite"
    >
      {message.text}
    </div>
  )
}

function BatchResultBadge({ status }: { status: string }) {
  const tone =
    status === 'success'
      ? 'border-emerald-700 dark:border-emerald-400 bg-emerald-500/10 text-emerald-800 dark:text-emerald-400'
      : status === 'skipped'
        ? 'border-amber-700 dark:border-amber-400 bg-amber-500/10 text-amber-800 dark:text-amber-500'
        : 'border-destructive/30 bg-destructive/10 text-destructive'

  return <span className={cn('rounded-full border px-2 py-0.5 text-[0.6875rem] font-medium uppercase tracking-[0.14em]', tone)}>{status}</span>
}

function BatchSummaryPanel({ summary, text }: { summary: GitBatchSummary; text: GitRepositoryBriefLabels }) {
  return (
    <div className="rounded-2xl border border-border/70 bg-background/60 p-4" data-testid="git-batch-summary">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-foreground">{text.batchTitle(summary.operationLabel)}</p>
          <p className="mt-1 text-xs text-muted-foreground">
            {summary.inProgress
              ? text.batchProgress(summary.completedCount, summary.targetCount)
              : text.batchCounts(summary.successCount, summary.failedCount, summary.skippedCount)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <Badge variant="secondary">{text.batchSucceeded(summary.successCount)}</Badge>
          <Badge variant="destructive">{text.batchFailed(summary.failedCount)}</Badge>
          <Badge variant="outline">{text.batchSkipped(summary.skippedCount)}</Badge>
        </div>
      </div>
      <ul className="mt-3 space-y-2">
        {summary.results.map((result) => (
          <li key={`${summary.operation}:${result.repositoryPath}:${result.status}`} className="rounded-xl border border-border/60 bg-muted/20 px-3 py-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-foreground">{result.repositoryLabel}</p>
                <p className="mt-1 text-xs text-muted-foreground">{result.message || result.code || result.repositoryPath}</p>
              </div>
              <BatchResultBadge status={result.status} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * One repository at a glance: its marks, the sync and commit actions with the reason of every disabled one, batch and
 * operation outcomes, and the app's content below. What the actions do stays in the app. With the commit action it needs
 * `ai-commit-ready-cue.css`.
 */
export function GitRepositoryBriefPanel({
  repository,
  selectionText,
  multiSelect = false,
  onRefresh,
  isLoading = false,
  isRefreshing = false,
  hasStatus = false,
  stale = false,
  error = null,
  onRetry,
  aiCompose,
  onPush,
  onPull,
  onRebase,
  activeRemoteOperation = null,
  isRebasing = false,
  openRemote,
  openDetails,
  batchSummary = null,
  statusMessage = null,
  labels,
  sectionProps,
  aiComposeProps,
  pushProps,
  pullProps,
  children,
}: GitRepositoryBriefProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const aiCommitReadyCueKey = useAiCommitReadyCueKey(aiCompose?.available ?? false, repository?.path ?? null)
  const reasonIdPrefix = useId()

  if (!repository) {
    return (
      <section className="flex min-h-[min(320px,50dvh)] items-center justify-center rounded-2xl border bg-card/80 text-center p-4">
        <div>
          <GitBranch className="mx-auto h-10 w-10 text-muted-foreground/80" aria-hidden="true" />
          <p className="mt-3 text-sm font-medium text-foreground">{text.empty}</p>
          <p className="mt-1 text-sm text-muted-foreground">{text.emptyDescription}</p>
        </div>
      </section>
    )
  }

  const pushLabel = activeRemoteOperation === 'push' ? text.pushing : text.push
  const pullLabel = activeRemoteOperation === 'pull' ? text.pulling : text.pull
  const rebaseLabel = isRebasing ? text.rebasing : text.rebase
  // Every disabled action in the grid says why, as visible text a keyboard user can read: a disabled button takes no focus
  // and its tooltip shows only on hover. Each reason is derived from the same condition that disables its button.
  const remoteOperationBusy = activeRemoteOperation !== null || isRebasing
  const reasonId = (name: string) => `${reasonIdPrefix}-${name}`
  const actionReasons: Array<{ id: string; text: string }> = []
  if (remoteOperationBusy) {
    actionReasons.push({ id: reasonId('remote'), text: text.remoteBusy })
  }
  if (openRemote && !openRemote.enabled && openRemote.disabledReason) {
    actionReasons.push({ id: reasonId('remote-open'), text: openRemote.disabledReason })
  }
  if (multiSelect) {
    actionReasons.push({ id: reasonId('detail'), text: text.multiSelectDisabled })
  }
  if (aiCompose?.needsChanges) {
    actionReasons.push({ id: reasonId('ai-compose'), text: text.aiComposeNeedsChanges })
  }
  /** The id of a reason that is shown, for aria-describedby; undefined when that action is not disabled for a stated reason. */
  const describedBy = (name: string) => (actionReasons.some((reason) => reason.id === reasonId(name)) ? reasonId(name) : undefined)

  return (
    <section className="flex min-h-0 flex-col rounded-2xl border bg-card/80" {...sectionProps}>
      <div className="border-b px-4 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            {repository.icon}
            <h3 className="min-w-0 truncate text-base font-semibold text-foreground">{repository.label}</h3>
            {repository.statusUnavailable ? (
              <Badge variant="outline">{text.statusNotLoaded}</Badge>
            ) : (
              <>
                {repository.marker}
                <Badge variant="secondary">{repository.syncText}</Badge>
              </>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Badge variant={multiSelect ? 'secondary' : 'outline'} data-testid="git-selection-mode-badge">
              {selectionText}
            </Badge>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2 xl:grid-cols-2 [&>*]:w-full">
          <StandardActionButton
            tone="neutral"
            labelWrap
            className="h-auto min-h-7 max-w-full whitespace-normal py-1"
            onClick={onRefresh}
            loading={isRefreshing || isLoading}
            loadingIcon={<RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />}
            aria-label={text.refresh}
            icon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
          >
            {text.refresh}
          </StandardActionButton>
          {aiCompose ? (
            <div className={'flex w-full items-stretch rounded-xl ai-commit-highlight'} data-testid="git-ai-commit-split-button">
              {aiCommitReadyCueKey > 0 ? <span key={aiCommitReadyCueKey} aria-hidden="true" className="ai-commit-ready-cue" data-testid="git-ai-commit-ready-cue" /> : null}
              <StandardActionButton
                tone="ai"
                onClick={aiCompose.onClick}
                loading={aiCompose.processing}
                disabled={!aiCompose.available || aiCompose.processing}
                aria-describedby={describedBy('ai-compose')}
                className="h-auto min-h-7 flex-1 rounded-r-none"
                data-testid="git-ai-commit-primary-action"
                {...aiComposeProps}
                icon={<Bot className="h-4 w-4" aria-hidden="true" />}
              >
                {text.aiCompose}
              </StandardActionButton>
              {aiCompose.alternate ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <StandardActionButton
                      tone="ai"
                      className="h-auto min-h-7 w-11 rounded-l-none border-l-0 px-0"
                      disabled={!aiCompose.available || aiCompose.processing}
                      aria-label={text.aiComposeMenu}
                      data-testid="git-ai-commit-alternate-trigger"
                      icon={<ChevronDown className="h-4 w-4" aria-hidden="true" />}
                    />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="min-w-48">
                    <DropdownMenuItem onSelect={aiCompose.alternate.onSelect} data-testid="git-ai-commit-alternate-action">
                      {aiCompose.alternate.label}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : null}
            </div>
          ) : null}
          <StandardActionButton
            tone="success"
            {...pushProps}
            onClick={onPush}
            loading={activeRemoteOperation === 'push'}
            disabled={remoteOperationBusy}
            aria-describedby={describedBy('remote')}
            icon={<ArrowUpFromLine className="h-4 w-4" aria-hidden="true" />}
          >
            {pushLabel}
          </StandardActionButton>
          <StandardActionButton
            tone="info"
            {...pullProps}
            onClick={onPull}
            loading={activeRemoteOperation === 'pull'}
            disabled={remoteOperationBusy}
            aria-describedby={describedBy('remote')}
            icon={<ArrowDownToLine className="h-4 w-4" aria-hidden="true" />}
          >
            {pullLabel}
          </StandardActionButton>
          <StandardActionButton
            tone="warning"
            onClick={onRebase}
            loading={isRebasing}
            disabled={remoteOperationBusy}
            aria-describedby={describedBy('remote')}
            icon={<GitPullRequestArrow className="h-4 w-4" aria-hidden="true" />}
          >
            {rebaseLabel}
          </StandardActionButton>
          {openRemote ? (
            <span title={openRemote.disabledReason || undefined} className="inline-flex w-full">
              <StandardActionButton
                tone="neutral"
                onClick={openRemote.onClick}
                disabled={!openRemote.enabled}
                aria-describedby={describedBy('remote-open')}
                className="w-full"
                data-testid="git-open-remote-repository-action"
                icon={<ExternalLink className="h-4 w-4" aria-hidden="true" />}
              >
                {text.openRemote}
              </StandardActionButton>
            </span>
          ) : null}
          {openDetails ? (
            <StandardActionButton
              tone="neutral"
              onClick={openDetails}
              aria-label={text.openDetailsOf(repository.label)}
              data-testid="git-open-repository-drawer-action"
              icon={<PanelRightOpen className="h-4 w-4" aria-hidden="true" />}
            >
              {text.openDetails}
            </StandardActionButton>
          ) : null}
        </div>
        {actionReasons.length > 0 ? (
          <ul className="mt-3 space-y-1 text-xs text-muted-foreground" data-testid="git-action-reasons">
            {actionReasons.map((reason) => (
              <li key={reason.id} id={reason.id}>
                {reason.text}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-4 space-y-3">
          {batchSummary ? <BatchSummaryPanel summary={batchSummary} text={text} /> : null}
          <StatusMessage message={statusMessage} />
          {isRefreshing && hasStatus ? (
            <div className="text-xs text-muted-foreground" aria-live="polite">
              {text.refreshingSummary}
            </div>
          ) : null}
          {stale ? (
            <div className="text-xs text-muted-foreground" aria-live="polite">
              {text.staleNotice}
            </div>
          ) : null}
          {error && hasStatus ? (
            <p className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-xs text-destructive" role="alert">
              {error}
            </p>
          ) : null}
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {error && !hasStatus ? (
          <div className="mb-4 flex flex-col items-center justify-center gap-3 text-center">
            <p className="max-w-md text-sm text-destructive">{error}</p>
            <StandardActionButton size="sm" tone="warning" onClick={onRetry} icon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}>
              {text.retry}
            </StandardActionButton>
          </div>
        ) : null}
        {children}
      </div>
    </section>
  )
}
