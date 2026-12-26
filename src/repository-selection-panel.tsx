import { useCallback, useDeferredValue, useEffect, useId, useMemo, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { AlertCircle, ChevronUp, Eye, FolderGit2, History, Pencil, RefreshCw, Star, X } from 'lucide-react'
import { Alert, AlertDescription, AlertTitle } from './alert.js'
import { AllScopeOption } from './all-scope-option.js'
import { Badge } from './badge.js'
import { Button } from './button.js'
import { InlineHelpTooltip } from './inline-help-tooltip.js'
import { RepositoryCardErrorBoundary } from './repository-card-error-boundary.js'
import { RepositoryCardSkeleton } from './repository-card.js'
import type { RepositoryAccess, ScopeRepository } from './repository-scope.js'
import { SearchInput } from './search-input.js'
import { Skeleton } from './skeleton.js'
import { cn } from './utils.js'

/** A repository the panel lists. `collapseToMore` folds it under the More toggle. */
export interface SelectableRepository extends ScopeRepository {
  collapseToMore?: boolean
}

export interface RepositorySelectionEntry {
  path: string
  accessType: RepositoryAccess
}

export type RepositoryListLayout = 'grid' | 'list'

/** The project's own repository: context by default, and apart from the list of the others. */
export const isMainRepository = (repository: Pick<ScopeRepository, 'name' | 'path'>) => repository.path === '.' || repository.name === 'main-repo'

export interface RepositoryRenderProps {
  access: RepositoryAccess | null
  onAccessChange: (access: RepositoryAccess | null) => void
  disabled: boolean
  /** Only one card of the panel draws the hint icons. */
  showActionHints: boolean
}

export interface RepositorySelectionPanelLabels {
  title: string
  optionalHint: string
  refresh: string
  searchLabel: string
  searchPlaceholder: string
  searchHint: string
  searchClear: string
  searchEmptyTitle: string
  searchEmptyDescription: string
  loadFailed: string
  noRepositories: string
  loadingRepository: string
  repositoryFailed: string
  recentLabel: string
  recentEmptyTitle: string
  recentEmptyDescription: string
  frequentLabel: string
  frequentEmptyTitle: string
  frequentEmptyDescription: string
  mainContextTitle: string
  mainContextDescription: string
  contextOnlyBadge: string
  singleTargetTitle: string
  singleTargetDescription: string
  more: (count: number) => string
  moreSummary: (count: number) => string
  moreExpand: (count: number) => string
  moreCollapse: (count: number) => string
  referenceHeading: string
  referenceCount: string
  referenceHint: string
  editHeading: string
  editCount: string
  hintHeading: string
  hiddenSelection: (count: number) => string
  allEditableBadge: string
  allReadOnlyBadge: string
  allTitle: string
  allDescription: string
  allActiveHint: string
  allGroup: string
  allEdit: string
  allRead: string
  allCovered: (count: number) => string
  allPause: string
  allPlay: string
}

const DEFAULT_LABELS: RepositorySelectionPanelLabels = {
  title: 'Target repositories (optional)',
  optionalHint: 'Choosing repositories is optional. It helps the agent understand the targets more accurately.',
  refresh: 'Refresh',
  searchLabel: 'Search repositories',
  searchPlaceholder: 'Search by repository name, path or tag:frontend',
  searchHint: 'Filter by display name, name or path; use tag:frontend to search tags.',
  searchClear: 'Clear repository search',
  searchEmptyTitle: 'No matching repositories',
  searchEmptyDescription: 'Adjust the keywords or clear the search to restore the full list.',
  loadFailed: 'Failed to load repositories',
  noRepositories: 'No repositories found in this project',
  loadingRepository: 'Loading repository',
  repositoryFailed: 'Failed to render repository card',
  recentLabel: 'Recent selections',
  recentEmptyTitle: 'No recent selection',
  recentEmptyDescription: 'This slot will fill after you choose a repository.',
  frequentLabel: 'Frequent selections',
  frequentEmptyTitle: 'No frequent selection',
  frequentEmptyDescription: 'This slot will fill as you choose repositories more often.',
  mainContextTitle: 'Main repository context',
  mainContextDescription: 'The project root stays visible for context only and is not part of the editable scope.',
  contextOnlyBadge: 'Context only',
  singleTargetTitle: 'Editable child repository',
  singleTargetDescription: 'The only child repository is selected by default, so you can review the editable scope.',
  more: (count) => `More (${count})`,
  moreSummary: (count) => `${count} repositories hidden by default`,
  moreExpand: (count) => `Expand More and show ${count} repositories`,
  moreCollapse: (count) => `Collapse More and hide ${count} repositories`,
  referenceHeading: 'Reference:',
  referenceCount: 'reference repositories',
  referenceHint: 'Reference repositories are read and analyzed',
  editHeading: 'Edit:',
  editCount: 'edit repositories',
  hintHeading: 'Hint:',
  hiddenSelection: (count) => `${count} selected repositories are currently hidden from the list`,
  allEditableBadge: 'All repositories (editable)',
  allReadOnlyBadge: 'All repositories (read-only)',
  allTitle: 'All',
  allDescription: 'The project root and every repository under it',
  allActiveHint: 'Everything under the project is included. Choose the active permission again to pick repositories one by one.',
  allGroup: 'Permission for all repositories',
  allEdit: 'Edit',
  allRead: 'Read',
  allCovered: (count) => `${count} repositories, all included`,
  allPause: 'Pause animation',
  allPlay: 'Play animation',
}

export interface RepositorySelectionPanelProps<T extends SelectableRepository> {
  repositories: readonly T[]
  selectedRepositories: readonly RepositorySelectionEntry[]
  /** What the list belongs to, such as a project id. A new one clears the search; a lone repository is chosen once per id. */
  scopeKey?: string | null
  disabled?: boolean
  className?: string
  isLoading?: boolean
  error?: string | null
  isRefreshing?: boolean
  emptyMessage?: string
  showHeader?: boolean
  scrollbarVisibility?: 'hidden' | 'visible'
  autoScrollExpandedMore?: boolean
  /** Slots of the "recent" row, and the paths that fill them, newest first. */
  latestSlotCount?: number
  latestPaths?: readonly string[]
  /** Slots of the "frequent" row, and the paths that fill them, most chosen first. */
  frequentSlotCount?: number
  frequentPaths?: readonly string[]
  /** `grid` draws two columns of cards; `list` draws rows, one to four columns by width. */
  layout?: RepositoryListLayout
  /** Offer the project's main repository (path `.`) as selectable above the others. Off, it is context only. */
  includeMainRepository?: boolean
  onRefresh?: () => void | Promise<void>
  onSelect: (repository: T, access: RepositoryAccess) => void
  onDeselect: (repository: T) => void
  /** The "All" scope held by the owner of the selection, or null. */
  allSelection?: RepositoryAccess | null
  /**
   * Called with the permission when the All option is chosen, and with null when it is cleared or a single repository is
   * chosen, deselected or re-permissioned. The owner empties its explicit list on a permission. The option is offered
   * only when this is given.
   */
  onAllSelectionChange?: (access: RepositoryAccess | null) => void
  /** The repositories a search keeps. `query` is trimmed, lower-cased and not empty. */
  filterRepositories: (repositories: readonly T[], query: string) => T[]
  /** Draws one repository as a card or a row. */
  renderRepository: (repository: T, props: RepositoryRenderProps) => ReactNode
  /** The icon of a repository in the All overview. */
  renderCoveredIcon: (repository: T) => ReactNode
  labels?: Partial<RepositorySelectionPanelLabels>
}

const NO_PATHS: readonly string[] = []

/**
 * A project's repositories as a scope picker: search, the recent and frequent choices, the list with its More group, the
 * All option and the summary of what is selected. The app supplies the choices it remembers and draws each repository.
 *
 * Needs `repository-list.css`, `repository-card.css` and `all-scope.css`.
 */
export function RepositorySelectionPanel<T extends SelectableRepository>({
  repositories,
  selectedRepositories,
  scopeKey,
  disabled = false,
  className = '',
  isLoading = false,
  error = null,
  isRefreshing = false,
  emptyMessage,
  showHeader = true,
  scrollbarVisibility = 'hidden',
  autoScrollExpandedMore = true,
  latestSlotCount = 0,
  latestPaths = NO_PATHS,
  frequentSlotCount = 0,
  frequentPaths = NO_PATHS,
  layout = 'grid',
  includeMainRepository = false,
  onRefresh,
  onSelect,
  onDeselect,
  allSelection = null,
  onAllSelectionChange,
  filterRepositories,
  renderRepository: renderItem,
  renderCoveredIcon,
  labels,
}: RepositorySelectionPanelProps<T>) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const morePanelId = useId()
  const repositoryListId = useId()
  const searchInputId = useId()
  const searchDescriptionId = useId()
  const searchEmptyStateId = useId()
  const moreToggleRef = useRef<HTMLButtonElement | null>(null)
  const [isMoreExpanded, setIsMoreExpanded] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const deferredSearchQuery = useDeferredValue(searchQuery)
  const autoSelectedRepositoryKeyRef = useRef<string | null>(null)
  const normalizedSearchQuery = deferredSearchQuery.trim().toLocaleLowerCase()
  const isSearchActive = normalizedSearchQuery.length > 0

  // Choosing or clearing a single repository ends the "All" scope: the request then carries an explicit list again.
  const handleSelect = useCallback(
    (repository: T, accessType: RepositoryAccess) => {
      onAllSelectionChange?.(null)
      onSelect(repository, accessType)
    },
    [onAllSelectionChange, onSelect],
  )

  const handleDeselect = useCallback(
    (repository: T) => {
      onAllSelectionChange?.(null)
      onDeselect(repository)
    },
    [onAllSelectionChange, onDeselect],
  )

  const mainRepository = useMemo(() => repositories.find(isMainRepository) ?? null, [repositories])
  const availableRepositories = useMemo(() => repositories.filter((repository) => !isMainRepository(repository)), [repositories])
  const selectableMainRepository = includeMainRepository ? mainRepository : null
  const filteredAvailableRepositories = useMemo(
    () => (isSearchActive ? filterRepositories(availableRepositories, normalizedSearchQuery) : [...availableRepositories]),
    [availableRepositories, filterRepositories, isSearchActive, normalizedSearchQuery],
  )
  const findAvailableRepositories = (paths: readonly string[]) =>
    paths.map((path) => availableRepositories.find((repository) => repository.path === path) ?? null).filter((repository): repository is T => repository !== null)
  // Two rows read the choices the app remembers: "recent" by when a repository was last chosen, "frequent" by how often.
  // The recent row takes no part in de-duplication: a repository it shows may appear again in the frequent row and in the
  // remaining list. Only the frequent row and the remaining list exclude each other.
  const latestRepositories = useMemo(
    () => findAvailableRepositories(latestPaths),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- findAvailableRepositories only reads availableRepositories
    [availableRepositories, latestPaths],
  )
  const frequentRepositories = useMemo(
    () => findAvailableRepositories(frequentPaths),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- findAvailableRepositories only reads availableRepositories
    [availableRepositories, frequentPaths],
  )
  const latestRepositorySlots = useMemo(
    () => Array.from({ length: latestSlotCount }, (_, index) => latestRepositories[index] ?? null),
    [latestSlotCount, latestRepositories],
  )
  const frequentRepositorySlots = useMemo(
    () => Array.from({ length: frequentSlotCount }, (_, index) => frequentRepositories[index] ?? null),
    [frequentSlotCount, frequentRepositories],
  )
  const frequentRepositoryPathSet = useMemo(() => new Set(frequentRepositories.map((repository) => repository.path)), [frequentRepositories])
  const nonFrequentRepositories = useMemo(() => availableRepositories.filter((repository) => !frequentRepositoryPathSet.has(repository.path)), [availableRepositories, frequentRepositoryPathSet])
  const defaultVisibleRepositories = useMemo(() => nonFrequentRepositories.filter((repository) => repository.collapseToMore !== true), [nonFrequentRepositories])
  const collapsedRepositories = useMemo(() => nonFrequentRepositories.filter((repository) => repository.collapseToMore === true), [nonFrequentRepositories])
  const visibleSearchRepositories = useMemo(
    () => (isSearchActive ? filteredAvailableRepositories : defaultVisibleRepositories),
    [defaultVisibleRepositories, filteredAvailableRepositories, isSearchActive],
  )

  const selectedCount = selectedRepositories.length
  const readCount = selectedRepositories.filter((repository) => repository.accessType === 'read').length
  const writeCount = selectedRepositories.filter((repository) => repository.accessType === 'write').length
  const availableCount = availableRepositories.length + (selectableMainRepository ? 1 : 0)
  const singleSelectableRepository = availableRepositories.length === 1 ? availableRepositories[0] : null
  const singleSelectableRepositoryKey = useMemo(() => (scopeKey && singleSelectableRepository ? `${scopeKey}:${singleSelectableRepository.path}` : null), [scopeKey, singleSelectableRepository])
  const canRenderRecentRows = !isSearchActive && availableRepositories.length > 1
  const shouldRenderLatestRow = canRenderRecentRows && latestSlotCount > 0
  const shouldRenderFrequentRow = canRenderRecentRows && frequentSlotCount > 0
  const shouldRenderMoreSection = !isSearchActive && collapsedRepositories.length > 0
  // Only the first rendered card shows the Eye / Pencil hints; the rest stay quiet.
  // Once any repository is selected (read or edit) the user has learned the gesture, so the
  // hinted style is dropped everywhere and comes back when the selection is emptied.
  const hintRepositoryPath =
    selectedRepositories.length > 0
      ? undefined
      : singleSelectableRepository
        ? singleSelectableRepository.path
        : ((shouldRenderLatestRow ? latestRepositories[0] : undefined) ?? (shouldRenderFrequentRow ? frequentRepositories[0] : undefined) ?? visibleSearchRepositories[0])?.path
  const isListLayout = layout === 'list'
  // Cards sit in two columns. Rows fill the list by its own width, so a wide workspace shows several columns of rows
  // (each wide enough for name, path and tags) and a narrow one falls back to a single column.
  const repositoryGroupClassName = isListLayout
    ? 'grid grid-cols-1 gap-1 @[44rem]/repository-list:grid-cols-2 @[70rem]/repository-list:grid-cols-3 @[96rem]/repository-list:grid-cols-4'
    : 'repository-grid grid gap-2 grid-cols-2'
  const renderRepository = (repository: T, keyPrefix = '') => (
    <RepositoryCardErrorBoundary key={`${keyPrefix}${repository.path}`} componentName={repository.name} message={text.repositoryFailed}>
      {renderItem(repository, {
        access: selectedRepositories.find((item) => item.path === repository.path)?.accessType ?? null,
        onAccessChange: (access) => (access ? handleSelect(repository, access) : handleDeselect(repository)),
        disabled,
        showActionHints: repository.path === hintRepositoryPath,
      })}
    </RepositoryCardErrorBoundary>
  )
  // One row of remembered repositories. The grid layout keeps its empty slots as placeholders; the list layout shows
  // only what exists, and no row at all while it has nothing.
  const renderRecentRow = ({
    rowKey,
    label,
    Icon,
    repositories: rowRepositories,
    slots,
    emptyTitle,
    emptyDescription,
  }: {
    rowKey: 'latest' | 'frequent'
    label: string
    Icon: ComponentType<{ className?: string }>
    repositories: T[]
    slots: (T | null)[]
    emptyTitle: string
    emptyDescription: string
  }) => {
    if (isListLayout && rowRepositories.length === 0) {
      return null
    }

    return (
      <div className="space-y-2" data-testid={`repository-selector-${rowKey}-row`}>
        <div className="flex items-center gap-2 px-0.5 text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">
          <Icon className="h-3.5 w-3.5" />
          <span>{label}</span>
        </div>

        <div data-testid={`repository-selector-${rowKey}-grid`} className={repositoryGroupClassName}>
          {(isListLayout ? rowRepositories : slots).map((repository, index) => {
            if (!repository) {
              return (
                <div
                  key={`${rowKey}-empty-${index}`}
                  data-testid={`repository-selector-${rowKey}-empty-${index + 1}`}
                  className="monospecs-repository-card monospecs-repository-card--neutral border-dashed bg-muted/20"
                >
                  <div className="monospecs-repository-card__content">
                    <div className="monospecs-repository-card__icon text-muted-foreground">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="monospecs-repository-card__text">
                      <div className="monospecs-repository-card__name text-muted-foreground">{emptyTitle}</div>
                      <div className="monospecs-repository-card__path">{emptyDescription}</div>
                    </div>
                  </div>
                </div>
              )
            }

            return renderRepository(repository, `${rowKey}-`)
          })}
        </div>
      </div>
    )
  }
  const moreCount = collapsedRepositories.length
  const showExpandedMore = shouldRenderMoreSection && isMoreExpanded
  const hasSearchableRepositories = availableRepositories.length > 1 || isSearchActive

  const renderRefreshButton = () => {
    if (!onRefresh) {
      return null
    }
    return (
      <div className="flex shrink-0 items-center gap-1">
        <Button
          data-testid="repository-selector-refresh"
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => {
            void onRefresh()
          }}
          disabled={disabled || isRefreshing || isLoading}
          className="h-7 px-2"
          title={text.refresh}
          aria-label={text.refresh}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
        </Button>
      </div>
    )
  }
  const mainRepositoryMatchesSearch = useMemo(
    () => selectableMainRepository !== null && (!isSearchActive || filterRepositories([selectableMainRepository], normalizedSearchQuery).length > 0),
    [filterRepositories, isSearchActive, normalizedSearchQuery, selectableMainRepository],
  )
  const hasSearchResults = filteredAvailableRepositories.length > 0
  const hasNoSearchResults = isSearchActive && !hasSearchResults && !mainRepositoryMatchesSearch
  const mainRepositorySection =
    selectableMainRepository && mainRepositoryMatchesSearch ? (
      <div data-testid="repository-selector-main-grid" className={repositoryGroupClassName}>
        {renderRepository(selectableMainRepository, 'main-')}
      </div>
    ) : null
  const searchField = (
    <>
      <label htmlFor={searchInputId} className="sr-only">
        {text.searchLabel}
      </label>
      <SearchInput
        id={searchInputId}
        density="default"
        iconSize="md"
        value={searchQuery}
        onChange={(event) => setSearchQuery(event.target.value)}
        placeholder={text.searchPlaceholder}
        aria-label={text.searchLabel}
        aria-controls={repositoryListId}
        aria-describedby={hasNoSearchResults ? searchEmptyStateId : searchDescriptionId}
        inputClassName="h-9 bg-background/80"
        data-testid="repository-selector-search-input"
        endAdornment={
          searchQuery ? (
            <button
              type="button"
              className="inline-flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => setSearchQuery('')}
              aria-label={text.searchClear}
              data-testid="repository-selector-search-clear"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null
        }
      />
    </>
  )
  // The repositories the list renders right now, used to count selected repositories that are out of sight: found by a
  // search, or hidden in the collapsed More group. While searching it is the filtered result set; otherwise it is the
  // recent and frequent rows, the default grid and, only while expanded, the More group.
  const visibleRepositories = useMemo<T[]>(() => {
    if (isSearchActive) {
      return filteredAvailableRepositories
    }

    const seenPaths = new Set<string>()
    const scope: T[] = []
    const addUnique = (repository: T) => {
      if (!seenPaths.has(repository.path)) {
        seenPaths.add(repository.path)
        scope.push(repository)
      }
    }

    if (shouldRenderLatestRow) {
      latestRepositories.forEach(addUnique)
    }
    if (shouldRenderFrequentRow) {
      frequentRepositories.forEach(addUnique)
    }
    defaultVisibleRepositories.forEach(addUnique)

    if (isMoreExpanded) {
      collapsedRepositories.forEach(addUnique)
    }

    return scope
  }, [
    collapsedRepositories,
    defaultVisibleRepositories,
    filteredAvailableRepositories,
    frequentRepositories,
    isMoreExpanded,
    isSearchActive,
    latestRepositories,
    shouldRenderFrequentRow,
    shouldRenderLatestRow,
  ])
  const visibleRepositoryPaths = useMemo(() => new Set(visibleRepositories.map((repository) => repository.path)), [visibleRepositories])
  const hiddenSelectedCount = useMemo(
    // The main repository has its own row above the list, so it is never a hidden selection.
    () => selectedRepositories.filter((repository) => !visibleRepositoryPaths.has(repository.path) && repository.path !== selectableMainRepository?.path).length,
    [selectableMainRepository, selectedRepositories, visibleRepositoryPaths],
  )

  const allSelectionLabel = (scope: RepositoryAccess) => (scope === 'write' ? text.allEditableBadge : text.allReadOnlyBadge)

  // The "All" option: the project root and every repository under it. Choosing a permission selects All (the parent
  // empties the explicit list); choosing the active permission again clears it.
  // While All is active the list folds into the overview card, which shows the icon of everything it covers.
  const covered = Boolean(onAllSelectionChange && allSelection)
  const coveredItems = (mainRepository ? [mainRepository, ...availableRepositories] : availableRepositories).map((repository) => ({
    flightKey: repository.path,
    name: repository.displayName || repository.name,
    icon: renderCoveredIcon(repository),
  }))
  // The overview takes the whole height of the list, so its wrapper must pass that height on.
  const listBodyClassName = covered ? 'flex h-full flex-col p-1' : 'space-y-3 p-1'
  const allOptionSection = onAllSelectionChange ? (
    <AllScopeOption
      access={allSelection}
      onChange={onAllSelectionChange}
      title={text.allTitle}
      description={text.allDescription}
      activeHint={text.allActiveHint}
      groupLabel={text.allGroup}
      editLabel={text.allEdit}
      readLabel={text.allRead}
      items={coveredItems}
      coveredLabel={text.allCovered(coveredItems.length)}
      pauseLabel={text.allPause}
      playLabel={text.allPlay}
      disabled={disabled || isRefreshing}
      testIdPrefix="repository-all"
    />
  ) : null

  useEffect(() => {
    setSearchQuery('')
  }, [scopeKey])

  useEffect(() => {
    if (!scopeKey) {
      autoSelectedRepositoryKeyRef.current = null
      return
    }

    if (isLoading || !singleSelectableRepository || !singleSelectableRepositoryKey) {
      autoSelectedRepositoryKeyRef.current = null
      return
    }

    if (autoSelectedRepositoryKeyRef.current === singleSelectableRepositoryKey) {
      return
    }

    autoSelectedRepositoryKeyRef.current = singleSelectableRepositoryKey
    // An "All" scope already covers the only repository; choosing it would end that scope.
    if (!allSelection) {
      handleSelect(singleSelectableRepository, 'write')
    }
  }, [allSelection, handleSelect, isLoading, scopeKey, singleSelectableRepository, singleSelectableRepositoryKey])

  useEffect(() => {
    if (!shouldRenderMoreSection && isMoreExpanded) {
      setIsMoreExpanded(false)
    }
  }, [isMoreExpanded, shouldRenderMoreSection])

  useEffect(() => {
    if (!autoScrollExpandedMore || !isMoreExpanded) {
      return
    }

    // The collapsed repositories open above the toggle, so keep the toggle in view and let the new rows grow upward from it.
    const frameId = window.requestAnimationFrame(() => {
      moreToggleRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    })

    return () => {
      window.cancelAnimationFrame(frameId)
    }
  }, [autoScrollExpandedMore, isMoreExpanded])

  return (
    <div data-testid="repository-selector" className={cn('flex min-h-0 flex-1 flex-col gap-3 overflow-hidden', className)}>
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {allSelection ? <span>{allSelectionLabel(allSelection)} </span> : null}
        {selectedCount > 0 && `${readCount} ${text.referenceCount} / ${writeCount} ${text.editCount}`}
      </div>

      {showHeader ? (
        <div className="flex shrink-0 items-center justify-between">
          <div className="flex items-center gap-2">
            <FolderGit2 className="h-4 w-4 text-muted-foreground" />
            <h3 className="text-sm font-medium text-foreground">{text.title}</h3>
            <InlineHelpTooltip label={text.optionalHint} content={text.optionalHint} />
            {allSelection ? (
              <Badge variant="secondary" className="text-xs">
                {text.allTitle}
              </Badge>
            ) : selectedCount > 0 ? (
              <Badge variant="secondary" className="text-xs">
                {selectedCount}/{availableCount}
              </Badge>
            ) : null}
          </div>

          {renderRefreshButton()}
        </div>
      ) : null}

      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-hidden">
        {isListLayout ? (
          // One toolbar row: search and refresh. It wraps rather than shrinking the list into a corner.
          <div data-testid="repository-selector-toolbar-row" className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2">
            {hasSearchableRepositories && !covered ? (
              <div className="relative min-w-56 flex-1 basis-64">
                {searchField}
                <span id={searchDescriptionId} className="sr-only">
                  {text.searchHint}
                </span>
              </div>
            ) : (
              <div className="flex-1" />
            )}
            {!showHeader ? renderRefreshButton() : null}
          </div>
        ) : (
          <>
            {hasSearchableRepositories && !covered ? (
              <div className="space-y-2 px-1">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">{searchField}</div>
                  <InlineHelpTooltip label={text.searchHint} content={text.searchHint} />
                  {/* When the header is hidden (e.g. preset task scope), surface the
                      refresh button inline with the search row so it stays visible. */}
                  {!showHeader ? renderRefreshButton() : null}
                </div>
                <span id={searchDescriptionId} className="sr-only">
                  {text.searchHint}
                </span>
              </div>
            ) : !showHeader && covered ? (
              <div className="flex justify-end px-1">{renderRefreshButton()}</div>
            ) : null}
          </>
        )}

        <div
          data-testid="repository-selector-list"
          className={cn(
            'repositoryListScroll repository-selection-list',
            isListLayout && '@container/repository-list',
            scrollbarVisibility === 'visible' ? 'repositoryListScroll--visible' : 'repositoryListScroll--hidden',
          )}
        >
          {isLoading && !isRefreshing ? (
            isListLayout ? (
              <div className="flex flex-col gap-1 p-1" data-testid="repository-selector-skeleton">
                {[...Array(5)].map((_, index) => (
                  <Skeleton key={index} className="h-11 rounded-lg" />
                ))}
              </div>
            ) : (
              <div className="repository-grid grid gap-2 p-1 grid-cols-2">
                {[...Array(4)].map((_, index) => (
                  <RepositoryCardSkeleton key={index} label={text.loadingRepository} />
                ))}
              </div>
            )
          ) : error ? (
            <Alert variant="destructive" className="m-4">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>{text.loadFailed}</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          ) : hasNoSearchResults && !covered ? (
            <div
              id={searchEmptyStateId}
              role="status"
              aria-live="polite"
              className="m-4 rounded-xl border border-dashed border-border/70 bg-background/50 px-4 py-5 text-sm text-muted-foreground"
              data-testid="repository-selector-search-empty"
            >
              <p className="font-medium text-foreground">{text.searchEmptyTitle}</p>
              <p className="mt-1 text-xs text-muted-foreground">{text.searchEmptyDescription}</p>
            </div>
          ) : availableRepositories.length === 0 && !selectableMainRepository ? (
            <div className="flex items-center justify-center 3xl:py-8 text-sm text-muted-foreground py-4">{emptyMessage ?? text.noRepositories}</div>
          ) : availableRepositories.length === 0 ? (
            <div id={repositoryListId} className={listBodyClassName}>
              {allOptionSection}
              {covered ? null : mainRepositorySection}
            </div>
          ) : singleSelectableRepository ? (
            <div data-testid="repository-selector-single-repo-state" className={listBodyClassName}>
              {allOptionSection}
              {covered ? null : (
                <>
                {selectableMainRepository ? (
                  mainRepositorySection
                ) : mainRepository ? (
                  <div data-testid="repository-selector-main-context" className="monospecs-repository-card monospecs-repository-card--neutral">
                    <div className="monospecs-repository-card__content">
                      <div className="monospecs-repository-card__icon">
                        <FolderGit2 className="h-4 w-4" />
                      </div>
                      <div className="monospecs-repository-card__text">
                        <div className="flex items-center gap-1.5 monospecs-repository-card__name">
                          <span>{text.mainContextTitle}</span>
                          <InlineHelpTooltip
                            label={text.mainContextDescription}
                            content={text.mainContextDescription}
                            className="h-4.5 w-4.5"
                          />
                        </div>
                        <div className="monospecs-repository-card__path">
                          {mainRepository.displayName || mainRepository.name} ({mainRepository.path || '.'})
                        </div>
                      </div>
                      <div className="monospecs-repository-card__badges">
                        <Badge variant="outline" className="text-[0.6875rem]">
                          {text.contextOnlyBadge}
                        </Badge>
                      </div>
                    </div>
                  </div>
                ) : null}

                <div className="space-y-2">
                  <div className="flex items-center gap-1.5">
                    <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted-foreground">{text.singleTargetTitle}</p>
                    <InlineHelpTooltip
                      label={text.singleTargetDescription}
                      content={text.singleTargetDescription}
                      className="h-4.5 w-4.5"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-2">{renderRepository(singleSelectableRepository)}</div>
                </div>
                </>
              )}
            </div>
          ) : (
            <div id={repositoryListId} className={listBodyClassName}>
              {allOptionSection}
              {covered ? null : (
                <>
                {mainRepositorySection}
                {shouldRenderLatestRow
                  ? renderRecentRow({
                      rowKey: 'latest',
                      label: text.recentLabel,
                      Icon: History,
                      repositories: latestRepositories,
                      slots: latestRepositorySlots,
                      emptyTitle: text.recentEmptyTitle,
                      emptyDescription: text.recentEmptyDescription,
                    })
                  : null}
                {shouldRenderFrequentRow
                  ? renderRecentRow({
                      rowKey: 'frequent',
                      label: text.frequentLabel,
                      Icon: Star,
                      repositories: frequentRepositories,
                      slots: frequentRepositorySlots,
                      emptyTitle: text.frequentEmptyTitle,
                      emptyDescription: text.frequentEmptyDescription,
                    })
                  : null}

                {visibleSearchRepositories.length > 0 || showExpandedMore ? (
                  <div data-testid="repository-selector-default-grid" className={repositoryGroupClassName}>
                    {visibleSearchRepositories.map((repository) => renderRepository(repository))}
                    {showExpandedMore ? (
                      // Expanded More repositories join the same grid, after the default ones and directly above the toggle.
                      <div id={morePanelId} data-testid="repository-selector-more-panel" className="contents">
                        {collapsedRepositories.map((repository) => renderRepository(repository))}
                      </div>
                    ) : null}
                  </div>
                ) : null}

                {shouldRenderMoreSection ? (
                  <div className="monospecs-repository-more" data-testid="repository-selector-more">
                    <button
                      type="button"
                      ref={moreToggleRef}
                      data-testid="repository-selector-more-toggle"
                      className="monospecs-repository-more__toggle"
                      aria-expanded={isMoreExpanded}
                      aria-controls={morePanelId}
                      aria-label={isMoreExpanded ? text.moreCollapse(moreCount) : text.moreExpand(moreCount)}
                      onClick={() => setIsMoreExpanded((previous) => !previous)}
                      disabled={disabled}
                    >
                      <div className="monospecs-repository-more__text">
                        <span className="monospecs-repository-more__title">{text.more(moreCount)}</span>
                        <span className="monospecs-repository-more__summary">{text.moreSummary(moreCount)}</span>
                      </div>
                      <ChevronUp aria-hidden="true" className={cn('h-4 w-4 text-muted-foreground transition-transform', isMoreExpanded && 'rotate-180')} />
                    </button>
                  </div>
                ) : null}
                </>
              )}
            </div>
          )}
        </div>

        {/* While All is active the overview card says it, and takes this height. */}
        {!covered && (selectedCount > 0 || allSelection) && (!isListLayout || allSelection || hiddenSelectedCount > 0) ? (
          <div
            data-testid="repository-selector-summary"
            className={cn(
              'shrink-0 rounded-md bg-muted/50 p-2 text-xs text-foreground',
              // Rows leave the list little height in a short window, so the counts share one wrapping line.
              isListLayout ? 'flex flex-wrap items-center gap-x-3 gap-y-0.5' : 'space-y-1',
            )}
          >
            {allSelection ? (
              <div className="flex min-w-0 items-center gap-1.5">
                <Badge variant="secondary" className="h-auto max-w-full whitespace-normal text-left text-[0.6875rem]" data-testid="repository-all-selection-badge" data-scope={allSelection}>
                  {allSelection === 'write' ? <Pencil className="h-3 w-3 shrink-0" aria-hidden="true" /> : <Eye className="h-3 w-3 shrink-0" aria-hidden="true" />}
                  <span className="min-w-0 break-words">{allSelectionLabel(allSelection)}</span>
                </Badge>
              </div>
            ) : null}
            {readCount > 0 ? (
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">{text.referenceHeading}</span>
                <span>
                  {readCount} {text.referenceCount}
                </span>
                <InlineHelpTooltip label={text.referenceHint} content={text.referenceHint} className="h-4 w-4" />
              </div>
            ) : null}
            {writeCount > 0 ? (
              <div>
                <span className="text-muted-foreground">{text.editHeading}</span> {writeCount} {text.editCount}
              </div>
            ) : null}
            {hiddenSelectedCount > 0 ? (
              <div data-testid="repository-selector-hidden-selected">
                <span className="text-muted-foreground">{text.hintHeading}</span> {text.hiddenSelection(hiddenSelectedCount)}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  )
}
