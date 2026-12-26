import { useId } from 'react'
import { AlertTriangle, Archive, CircleDot } from 'lucide-react'
import { Button } from '../button.js'
import { SearchInput } from '../search-input.js'
import { ToggleGroup, ToggleGroupItem } from '../toggle-group.js'
import { useUiText } from '../ui-text.js'
import { cn } from '../utils.js'
import { hasZeroTasksWarning } from './openspec-change.js'

export type OpenSpecStatusFilter = 'all' | 'active' | 'archived'

/** One change of the history, as the list reads it. */
export interface OpenSpecChangeListEntry {
  folderName: string
  name: string
  title?: string | null
  isArchived: boolean
  archiveDate?: string | null
  completedTaskCount: number
  totalTaskCount: number
  taskWarnings?: readonly string[]
  metadata?: { schema?: string | null } | null
}

const FILTER_LABEL_KEYS: Record<OpenSpecStatusFilter, string> = {
  all: 'project.openspecHistory.filter.all',
  active: 'project.openspecHistory.filter.active',
  archived: 'project.openspecHistory.filter.archived',
}
const FILTERS: OpenSpecStatusFilter[] = ['all', 'active', 'archived']

export interface OpenSpecChangeListProps<E extends OpenSpecChangeListEntry = OpenSpecChangeListEntry> {
  status: 'idle' | 'loading' | 'ready' | 'error'
  entries: readonly E[]
  /** Changes on the server that match, of which `entries` are loaded. */
  totalCount?: number
  /** Offers Load more. */
  hasMore?: boolean
  loadingMore?: boolean
  /** Why the list could not be loaded, shown when `status` is `error`. */
  errorText?: string
  /** Why Load more failed. */
  loadMoreErrorText?: string
  statusFilter: OpenSpecStatusFilter
  onStatusFilterChange: (filter: OpenSpecStatusFilter) => void
  query: string
  onQueryChange: (query: string) => void
  onClearFilters: () => void
  /** The folder name of the selected change, so the row can say it is selected. */
  selectedFolderName?: string
  onSelect: (entry: E) => void
  onLoadMore: () => void
  onRetry: () => void
}

/**
 * The change history of one source: active changes first, then archived ones. Each row says Active or Archived in text, and an
 * archived row shows its date. The app narrows the list by the status filter and the search, and appends the next page.
 *
 * Text: `UiTextProvider`.
 */
export function OpenSpecChangeList<E extends OpenSpecChangeListEntry = OpenSpecChangeListEntry>({
  status,
  entries,
  totalCount = entries.length,
  hasMore = false,
  loadingMore = false,
  errorText,
  loadMoreErrorText,
  statusFilter,
  onStatusFilterChange,
  query,
  onQueryChange,
  onClearFilters,
  selectedFolderName,
  onSelect,
  onLoadMore,
  onRetry,
}: OpenSpecChangeListProps<E>) {
  const t = useUiText()
  const filtersActive = statusFilter !== 'all' || query.trim() !== ''
  const activeEntries = entries.filter((entry) => !entry.isArchived)
  const archivedEntries = entries.filter((entry) => entry.isArchived)

  let body
  if (status === 'error') {
    body = (
      <div role="alert" className="flex flex-col items-start gap-2 py-3">
        <p className="text-sm text-foreground">{errorText}</p>
        <Button type="button" variant="outline" size="sm" onClick={onRetry}>
          {t('project.openspecHistory.retry')}
        </Button>
      </div>
    )
  } else if (status !== 'ready') {
    body = (
      <p role="status" className="py-3 text-sm text-muted-foreground">
        {t('project.openspecHistory.changes.loading')}
      </p>
    )
  } else if (entries.length === 0) {
    body = filtersActive ? (
      <div className="flex flex-col items-start gap-2 py-3">
        <p className="text-sm text-muted-foreground">{t('project.openspecHistory.changes.noMatches')}</p>
        <Button type="button" variant="outline" size="sm" onClick={onClearFilters}>
          {t('project.openspecHistory.filter.clear')}
        </Button>
      </div>
    ) : (
      <p className="py-3 text-sm text-muted-foreground">{t('project.openspecHistory.changes.empty')}</p>
    )
  } else {
    body = (
      <>
        {activeEntries.length > 0 ? <ChangeGroup heading={t('project.openspecHistory.changes.groupActive')} entries={activeEntries} selectedFolderName={selectedFolderName} onSelect={onSelect} /> : null}
        {archivedEntries.length > 0 ? <ChangeGroup heading={t('project.openspecHistory.changes.groupArchived')} entries={archivedEntries} selectedFolderName={selectedFolderName} onSelect={onSelect} /> : null}
        {hasMore ? (
          <div className="flex flex-col items-start gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={onLoadMore} disabled={loadingMore}>
              {loadingMore ? t('project.openspecHistory.changes.loadingMore') : t('project.openspecHistory.changes.loadMore')}
            </Button>
          </div>
        ) : null}
        {loadMoreErrorText ? (
          <div role="alert" className="flex flex-col items-start gap-2 pt-2">
            <p className="text-sm text-foreground">{loadMoreErrorText}</p>
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              {t('project.openspecHistory.retry')}
            </Button>
          </div>
        ) : null}
      </>
    )
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2" data-testid="openspec-change-list">
      <div className="flex shrink-0 flex-col gap-2">
        <ToggleGroup
          type="single"
          variant="outline"
          size="sm"
          value={statusFilter}
          onValueChange={(value) => {
            if (value) {
              onStatusFilterChange(value as OpenSpecStatusFilter)
            }
          }}
          aria-label={t('project.openspecHistory.filter.label')}
          className="flex-wrap"
        >
          {FILTERS.map((filter) => (
            <ToggleGroupItem key={filter} value={filter} className="px-2.5 text-xs">
              {t(FILTER_LABEL_KEYS[filter])}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <SearchInput
          density="compact"
          iconSize="sm"
          type="search"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
          aria-label={t('project.openspecHistory.changes.search')}
          placeholder={t('project.openspecHistory.changes.searchPlaceholder')}
          inputClassName="h-8 text-sm"
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto" aria-busy={status === 'loading' || loadingMore || undefined}>
        {body}
        {status === 'ready' && entries.length > 0 ? (
          <p className="pt-2 text-xs text-muted-foreground">{t('project.openspecHistory.changes.showing', { shown: entries.length, total: totalCount })}</p>
        ) : null}
      </div>
    </div>
  )
}

interface ChangeGroupProps<E> {
  heading: string
  entries: readonly E[]
  selectedFolderName?: string
  onSelect: (entry: E) => void
}

function ChangeGroup<E extends OpenSpecChangeListEntry>({ heading, entries, selectedFolderName, onSelect }: ChangeGroupProps<E>) {
  const headingId = useId()
  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-1 pb-3">
      <h4 id={headingId} className="px-1 pb-0.5 text-xs font-semibold text-muted-foreground">
        {heading}
      </h4>
      <ul className="flex flex-col gap-1">
        {entries.map((entry) => (
          <li key={entry.folderName}>
            <ChangeRow entry={entry} selected={entry.folderName === selectedFolderName} onSelect={onSelect} />
          </li>
        ))}
      </ul>
    </section>
  )
}

interface ChangeRowProps<E> {
  entry: E
  selected: boolean
  onSelect: (entry: E) => void
}

function ChangeRow<E extends OpenSpecChangeListEntry>({ entry, selected, onSelect }: ChangeRowProps<E>) {
  const t = useUiText()
  const StatusIcon = entry.isArchived ? Archive : CircleDot
  const zeroTasks = hasZeroTasksWarning(entry.taskWarnings)
  const schema = entry.metadata?.schema
  return (
    <button
      type="button"
      onClick={() => onSelect(entry)}
      aria-current={selected ? 'true' : undefined}
      className={cn(
        'flex w-full min-w-0 flex-col gap-0.5 rounded-md border px-3 py-2 text-left transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        selected ? 'border-primary bg-muted' : 'border-border hover:bg-muted/60',
      )}
    >
      <span className="truncate text-sm font-medium text-foreground">{entry.title || entry.name}</span>
      <span className="truncate font-mono text-[0.6875rem] leading-4 text-muted-foreground">{entry.name}</span>
      <span className="flex flex-wrap items-center gap-x-3 gap-y-0.5 pt-0.5 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1">
          <StatusIcon aria-hidden="true" className="size-3.5" />
          {entry.isArchived ? t('project.openspecHistory.status.archived') : t('project.openspecHistory.status.active')}
        </span>
        {entry.isArchived && entry.archiveDate ? <span>{t('project.openspecHistory.changes.archivedOn', { date: entry.archiveDate })}</span> : null}
        {entry.totalTaskCount > 0 ? (
          <span>{t('project.openspecHistory.changes.tasks', { done: entry.completedTaskCount, total: entry.totalTaskCount })}</span>
        ) : null}
        {schema ? (
          <span className="rounded border border-border px-1 font-mono text-[0.6875rem] leading-4" title={t('project.openspecHistory.changes.schemaHint')} data-testid="openspec-change-schema">
            {schema}
          </span>
        ) : null}
        {zeroTasks ? (
          <span className="inline-flex items-center text-[var(--status-warning)]" role="img" aria-label={t('project.openspecHistory.changes.zeroTasks')} title={t('project.openspecHistory.changes.zeroTasks')}>
            <AlertTriangle aria-hidden="true" className="size-3.5" />
          </span>
        ) : null}
      </span>
    </button>
  )
}
