import { useId, useRef, type ComponentProps, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, Check, CircleDot, EyeOff, GitBranch, Link2Off, RefreshCw, SlidersHorizontal, X } from 'lucide-react'
import { Badge } from './badge.js'
import { InlineHelpTooltip } from './inline-help-tooltip.js'
import type { RepositorySyncState } from './repository-status.js'
import { useRovingFocus } from './roving-focus.js'
import { SearchInput } from './search-input.js'
import { StandardActionButton } from './standard-action-button.js'
import { cn } from './utils.js'

/** Marks the two controls of a row, which the list's roving focus moves between. */
const ITEM_ATTRIBUTE = 'data-git-repository-item'

export interface GitRepositoryListItem {
  path: string
  /** Reported when the row is chosen. */
  name: string
  label: string
  code?: string | null
  branch?: string | null
  /** The status was not read: the marks are left out and the row says so. */
  statusUnavailable?: boolean
  /** How the branch stands against its upstream, as `getRepositorySyncSummary` words it. */
  sync?: { state: RepositorySyncState | null; className: string; shortLabel: string; countLabel?: string | null }
  aheadCount?: number
  behindCount?: number
  unpushedCommitCount?: number
  /** The changed-files mark. */
  marker?: ReactNode
  icon?: ReactNode
  /** The repository whose summary is shown. */
  active: boolean
  /** Ticked for a batch action. */
  selected: boolean
  excluded?: boolean
}

export interface GitRepositoryListLabels {
  title: string
  description: string
  refresh: string
  refreshing: string
  manageExclusions: string
  selectChanged: string
  selectChangedNone: string
  selectAll: string
  clearSelection: string
  clearSelectionNone: string
  selectionCount: (count: number) => string
  monitoringDisabled: string
  searchLabel: string
  searchPlaceholder: string
  searchHint: string
  searchClear: string
  noMatches: string
  noMatchesHint: string
  toggleSelection: (name: string) => string
  excluded: string
  statusNotLoaded: string
  selected: string
}

const DEFAULT_LABELS: GitRepositoryListLabels = {
  title: 'Repositories',
  description: 'The repositories of this project.',
  refresh: 'Refresh',
  refreshing: 'Refreshing repositories',
  manageExclusions: 'Manage exclusions',
  selectChanged: 'Select changed',
  selectChangedNone: 'No repository has changes.',
  selectAll: 'Select all',
  clearSelection: 'Clear selection',
  clearSelectionNone: 'Nothing is selected.',
  selectionCount: (count) => `${count} selected`,
  monitoringDisabled: 'Automatic refresh is off.',
  searchLabel: 'Search repositories',
  searchPlaceholder: 'Search repositories',
  searchHint: 'Search by name, code or branch.',
  searchClear: 'Clear search',
  noMatches: 'No matching repositories',
  noMatchesHint: 'Try a shorter search.',
  toggleSelection: (name) => `Select ${name}`,
  excluded: 'Excluded',
  statusNotLoaded: 'Status not loaded',
  selected: 'Current',
}

export interface GitRepositoryListProps {
  /** The rows the search and sorting leave. */
  repositories: readonly GitRepositoryListItem[]
  /** All repositories, before the search. */
  totalCount: number
  /** How many have changes. */
  changedCount: number
  selectedCount: number
  searchQuery: string
  onSearchQueryChange: (query: string) => void
  onSelect: (name: string) => void
  onToggleSelection: (path: string) => void
  onSelectChanged: () => void
  onClearSelection: () => void
  onSelectAll: () => void
  onRefresh: () => void
  isRefreshing?: boolean
  refreshError?: string | null
  monitoringEnabled?: boolean
  /** Changes for each commit run that targets the active repository; its row answers once (`super-commit-run.css`). */
  landingKey?: string | null
  onManageExclusions?: () => void
  labels?: Partial<GitRepositoryListLabels>
  /** Attributes of the Select all button and of the list, such as guided-tour anchors. */
  selectAllProps?: ComponentProps<'button'> & { [key: `data-${string}`]: string | undefined }
  listProps?: ComponentProps<'ul'> & { [key: `data-${string}`]: string | undefined }
  manageExclusionsTestId?: string
  /** The search field's id; give each list on a page its own. */
  searchInputId?: string
}

function SyncStateIcon({ syncState }: { syncState: RepositorySyncState | null }) {
  const Icon = syncState === 'synced' ? Check : syncState === 'ahead' ? ArrowUp : syncState === 'behind' ? ArrowDown : syncState === 'diverged' ? ArrowUpDown : syncState === 'no_upstream' ? Link2Off : null
  return Icon ? <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /> : null
}

/**
 * The repositories of a project, with batch selection and search. The list is one Tab stop and the arrow keys move
 * through its checkboxes and rows. Filtering, selection and refreshing stay in the app.
 */
export function GitRepositoryList({
  repositories,
  totalCount,
  changedCount,
  selectedCount,
  searchQuery,
  onSearchQueryChange,
  onSelect,
  onToggleSelection,
  onSelectChanged: onSelectChangedRepositories,
  onClearSelection,
  onSelectAll: onSelectAllRepositories,
  onRefresh: onRefreshRepositories,
  isRefreshing = false,
  refreshError = null,
  monitoringEnabled: gitAutoRefreshEnabled = true,
  landingKey,
  onManageExclusions,
  labels,
  selectAllProps,
  listProps,
  manageExclusionsTestId = 'git-manage-exclusions',
  searchInputId = 'git-repository-search-input',
}: GitRepositoryListProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const repositoryListId = useId()
  const selectionHintId = useId()
  const listRef = useRef<HTMLUListElement>(null)
  const listKeyboard = useRovingFocus(listRef, {
    selector: `[${ITEM_ATTRIBUTE}]`,
    track: 'element',
    initialItem: (items) => items.find((item) => item.getAttribute('aria-pressed') === 'true'),
  })
  const hasNoResults = totalCount > 0 && repositories.length === 0
  // A disabled button takes no focus and shows no tooltip to a keyboard user, so the reason is visible text, and both
  // buttons point at it with aria-describedby.
  const selectChangedReason = changedCount === 0 ? text.selectChangedNone : null
  const clearSelectionReason = selectedCount === 0 ? text.clearSelectionNone : null
  const selectionReason = [selectChangedReason, clearSelectionReason].filter(Boolean).join(' ')

  return (
    <section className="flex min-h-0 flex-col rounded-2xl border bg-card/80">
      <div className="border-b px-4 py-3">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-semibold text-foreground">{text.title}</h3>
          <InlineHelpTooltip label={text.description} content={text.description} side="bottom" />
        </div>
        {refreshError ? (
          <p className="mt-2 rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-xs text-destructive" role="alert">
            {refreshError}
          </p>
        ) : null}
        {isRefreshing ? (
          <p className="mt-2 text-xs text-muted-foreground" role="status" aria-live="polite">
            {text.refreshing}
          </p>
        ) : null}
        {onManageExclusions ? (
          <div className="mt-3">
            <StandardActionButton
              type="button"
              size="sm"
              tone="neutral"
              onClick={onManageExclusions}
              data-testid={manageExclusionsTestId}
              icon={<SlidersHorizontal className="h-4 w-4" aria-hidden="true" />}
            >
              {text.manageExclusions}
            </StandardActionButton>
          </div>
        ) : null}
        <div className="mt-3 grid grid-cols-2 gap-2 [&>*]:w-full">
          <StandardActionButton
            type="button"
            size="sm"
            tone="neutral"
            labelWrap
            className="h-auto min-h-7 max-w-full whitespace-normal py-1"
            onClick={onRefreshRepositories}
            loading={isRefreshing}
            loadingIcon={<RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />}
            disabled={isRefreshing}
            aria-label={isRefreshing ? text.refreshing : text.refresh}
            title={isRefreshing ? text.refreshing : text.refresh}
            data-testid="git-repository-list-refresh"
            icon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
          >
            {text.refresh}
          </StandardActionButton>
          <StandardActionButton
            type="button"
            size="sm"
            tone="info"
            labelWrap
            className="h-auto min-h-7 max-w-full whitespace-normal py-1"
            onClick={onSelectChangedRepositories}
            disabled={changedCount === 0}
            aria-describedby={selectChangedReason ? selectionHintId : undefined}
            data-testid="git-select-changed-repositories"
            icon={<CircleDot className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            {text.selectChanged}
          </StandardActionButton>
          <StandardActionButton
            type="button"
            size="sm"
            tone="highlight"
            onClick={onSelectAllRepositories}
            disabled={totalCount === 0}
            data-testid="git-select-all-repositories"
            {...selectAllProps}
            icon={<Check className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            {text.selectAll}
          </StandardActionButton>
          <StandardActionButton
            type="button"
            size="sm"
            tone="neutral"
            onClick={onClearSelection}
            disabled={selectedCount === 0}
            aria-describedby={clearSelectionReason ? selectionHintId : undefined}
            data-testid="git-clear-repository-selection"
            icon={<X className="h-3.5 w-3.5" aria-hidden="true" />}
          >
            {text.clearSelection}
          </StandardActionButton>
          <div className="flex items-center">
            <Badge variant="secondary" data-testid="git-selected-repository-count">
              {text.selectionCount(selectedCount)}
            </Badge>
          </div>
        </div>
        {selectionReason ? (
          <p id={selectionHintId} className="mt-2 text-xs text-muted-foreground" data-testid="git-selection-hint">
            {selectionReason}
          </p>
        ) : null}
        {!gitAutoRefreshEnabled ? (
          <p className="mt-2 rounded-md bg-muted/60 px-3 py-2 text-xs text-muted-foreground" role="status">
            {text.monitoringDisabled}
          </p>
        ) : null}
        <div className="relative mt-3">
          <label htmlFor={searchInputId} className="sr-only">
            {text.searchLabel}
          </label>
          <SearchInput
            id={searchInputId}
            density="default"
            iconSize="md"
            value={searchQuery}
            onChange={(event) => onSearchQueryChange(event.target.value)}
            placeholder={text.searchPlaceholder}
            aria-label={text.searchLabel}
            aria-controls={repositoryListId}
            inputClassName="h-9 bg-background/80"
            data-testid="git-repository-search-input"
            endAdornment={
              <>
                <InlineHelpTooltip label={text.searchHint} content={text.searchHint} />
                {searchQuery ? (
                  <button
                    type="button"
                    className="inline-flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    onClick={() => onSearchQueryChange('')}
                    aria-label={text.searchClear}
                    data-testid="git-repository-search-clear"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </>
            }
          />
        </div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {hasNoResults ? (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-dashed border-border/70 bg-background/50 px-4 py-5 text-sm text-muted-foreground"
            data-testid="git-repository-search-empty"
          >
            <div className="flex items-center gap-1.5">
              <p className="font-medium text-foreground">{text.noMatches}</p>
              <InlineHelpTooltip label={text.noMatchesHint} content={text.noMatchesHint} />
            </div>
          </div>
        ) : (
          <ul
            ref={listRef}
            className="space-y-2"
            id={repositoryListId}
            aria-label={text.title}
            onKeyDown={listKeyboard.onKeyDown}
            onFocus={listKeyboard.onFocus}
            data-testid="git-repository-list"
            {...listProps}
          >
            {repositories.map((repository) => {
              const { sync, statusUnavailable, active: isActive, selected: isSelected } = repository

              return (
                <li key={repository.path}>
                  <div
                    className={cn(
                      'relative rounded-xl border border-border/60 bg-background/70 transition-colors',
                      isActive && 'border-primary/60 bg-primary/5 shadow-sm',
                      isSelected && 'ring-1 ring-primary/20',
                    )}
                  >
                    {isActive && landingKey ? <span key={landingKey} className="super-commit-landing" aria-hidden="true" data-testid="git-repository-landing" /> : null}
                    <div className="flex items-center gap-3 px-3 py-2.5">
                      <label className="flex shrink-0 items-center">
                        <input
                          type="checkbox"
                          {...{ [ITEM_ATTRIBUTE]: true }}
                          className="h-4 w-4 rounded border-border text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                          checked={isSelected}
                          onChange={() => onToggleSelection(repository.path)}
                          aria-label={text.toggleSelection(repository.label)}
                          data-testid={`git-repository-select-${repository.path}`}
                        />
                      </label>
                      <button
                        type="button"
                        {...{ [ITEM_ATTRIBUTE]: true }}
                        className="flex min-w-0 flex-1 flex-wrap items-center gap-x-1.5 gap-y-0.5 text-left"
                        onClick={() => onSelect(repository.name)}
                        aria-pressed={isActive}
                      >
                        {!statusUnavailable ? repository.marker : null}
                        {!statusUnavailable && sync && (
                          <span className={cn('inline-flex shrink-0 items-center gap-0.5', sync.className)}>
                            <SyncStateIcon syncState={sync.state} />
                            {sync.state === 'ahead' || sync.state === 'behind' ? (
                              <span className="text-[0.6875rem] font-semibold leading-4 tabular-nums">
                                {sync.state === 'ahead' ? repository.aheadCount || repository.unpushedCommitCount : repository.behindCount}
                              </span>
                            ) : sync.countLabel ? (
                              <span className="text-[0.6875rem] font-medium leading-4 max-w-[120px] truncate">{sync.countLabel}</span>
                            ) : sync.state === 'synced' || sync.state === 'no_upstream' ? null : (
                              <span className="text-[0.6875rem] font-medium leading-4">{sync.shortLabel}</span>
                            )}
                          </span>
                        )}
                        {repository.icon}
                        {repository.excluded ? (
                          <span
                            role="img"
                            aria-label={text.excluded}
                            title={text.excluded}
                            className="inline-flex shrink-0 items-center text-muted-foreground"
                          >
                            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        ) : null}
                        <span className="truncate text-sm font-medium text-foreground">{repository.label}</span>
                        {repository.code ? <span className="shrink-0 text-xs font-normal text-muted-foreground">{repository.code}</span> : null}
                        {repository.branch ? (
                          <span className="inline-flex shrink-0 items-center gap-0.5 text-xs text-muted-foreground">
                            <GitBranch className="h-3 w-3" aria-hidden="true" />
                            <span className="truncate max-w-[120px]">{repository.branch}</span>
                          </span>
                        ) : null}
                        {statusUnavailable ? <span className="shrink-0 text-xs text-muted-foreground">{text.statusNotLoaded}</span> : null}
                        {isActive ? (
                          <Badge variant="secondary" className="shrink-0">
                            {text.selected}
                          </Badge>
                        ) : null}
                      </button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}
