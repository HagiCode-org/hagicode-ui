import type { ReactNode } from 'react'
import { Button } from './button.js'
import { Input } from './input.js'
import type { RepositoryAccess } from './repository-scope.js'
import { cn } from './utils.js'

export interface OtherProjectsSelectorLabels {
  search: string
  searchPlaceholder: string
  batchGroup: string
  batchReference: string
  batchEdit: string
  batchClear: string
  tagFilters: string
  searching: (count: number) => string
  emptyTitle: string
  emptyDescription: string
  noMatches: string
}

const DEFAULT_LABELS: OtherProjectsSelectorLabels = {
  search: 'Search projects and repositories',
  searchPlaceholder: 'Search projects and repositories',
  batchGroup: 'Batch actions on matches',
  batchReference: 'Reference',
  batchEdit: 'Edit',
  batchClear: 'Clear',
  tagFilters: 'Tag filters',
  searching: (count) => `Searching ${count} projects…`,
  emptyTitle: 'No other projects',
  emptyDescription: 'Add another project to reference its repositories here.',
  noMatches: 'No projects match the search.',
}

export interface OtherProjectsSelectorProps {
  /** Above the search, usually an `AllScopeOption`. It shares this component's column, so its icons fly from the list. */
  allOption?: ReactNode
  query: string
  onQueryChange: (query: string) => void
  /** The list is locked: by the surface, or because "all" already covers it. It stays readable. */
  readOnly?: boolean
  /** No search is running or nothing matches it, so the batch buttons have nothing to act on. */
  batchDisabled?: boolean
  /** Sets every matching repository to the permission, or clears them. */
  onBatch: (access: RepositoryAccess | null) => void
  tags?: readonly string[]
  activeTags?: readonly string[]
  onToggleTag?: (tag: string) => void
  /** Projects a running search still has to load. */
  searchingCount?: number
  /** There is no other project at all. */
  empty?: boolean
  /** The search leaves no project. */
  noMatches?: boolean
  scrollbarVisibility?: 'hidden' | 'visible'
  className?: string
  /** One `OtherProjectRow` or `OtherProjectCard` per project. */
  children?: ReactNode
  labels?: Partial<OtherProjectsSelectorLabels>
}

/**
 * The other-projects picker: a search with tag filters, batch actions on the matching repositories and a row per project.
 * The app searches, filters and holds the selection. Needs `repository-list.css`.
 */
export function OtherProjectsSelector({
  allOption,
  query,
  onQueryChange,
  readOnly = false,
  batchDisabled = false,
  onBatch,
  tags = [],
  activeTags = [],
  onToggleTag,
  searchingCount = 0,
  empty = false,
  noMatches = false,
  scrollbarVisibility = 'hidden',
  className,
  children,
  labels,
}: OtherProjectsSelectorProps) {
  const text = { ...DEFAULT_LABELS, ...labels }

  return (
    <div data-testid="other-projects-selector" className={cn('flex min-h-0 min-w-0 flex-1 flex-col gap-3', className)}>
      {allOption}
      <>
        <div className="flex min-w-0 flex-row flex-wrap items-center gap-2">
          <Input
            type="search"
            value={query}
            disabled={readOnly}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder={text.searchPlaceholder}
            aria-label={text.search}
            data-testid="other-projects-search"
            className="h-8 min-w-0 flex-1 text-sm"
          />
          <div role="group" aria-label={text.batchGroup} className="flex shrink-0 flex-wrap items-center gap-1">
            <Button type="button" size="sm" variant="outline" className="h-8 px-2 text-xs" disabled={batchDisabled} data-testid="other-projects-batch-reference" onClick={() => onBatch('read')}>
              {text.batchReference}
            </Button>
            <Button type="button" size="sm" variant="outline" className="h-8 px-2 text-xs" disabled={batchDisabled} data-testid="other-projects-batch-edit" onClick={() => onBatch('write')}>
              {text.batchEdit}
            </Button>
            <Button type="button" size="sm" variant="ghost" className="h-8 px-2 text-xs" disabled={batchDisabled} data-testid="other-projects-batch-clear" onClick={() => onBatch(null)}>
              {text.batchClear}
            </Button>
          </div>
        </div>

        {tags.length > 0 ? (
          <div role="group" aria-label={text.tagFilters} className="flex min-w-0 flex-wrap gap-1">
            {tags.map((tag) => {
              const pressed = activeTags.includes(tag)
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={pressed}
                  disabled={readOnly}
                  onClick={() => onToggleTag?.(tag)}
                  className={cn(
                    'rounded-full border px-2 py-0.5 text-[0.6875rem] outline-none transition-colors motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-ring',
                    pressed ? 'border-foreground bg-foreground text-background' : 'border-border/70 text-muted-foreground hover:text-foreground',
                  )}
                >
                  {tag}
                </button>
              )
            })}
          </div>
        ) : null}

        {searchingCount > 0 ? (
          <p role="status" className="text-xs text-muted-foreground" data-testid="other-projects-searching">
            {text.searching(searchingCount)}
          </p>
        ) : null}

        {empty ? (
          <div data-testid="other-projects-empty" className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 p-4 text-center">
            <div className="space-y-2">
              <div className="text-sm font-medium text-foreground">{text.emptyTitle}</div>
              <div className="text-xs text-muted-foreground">{text.emptyDescription}</div>
            </div>
          </div>
        ) : noMatches ? (
          <p data-testid="other-projects-no-matches" className="px-1 py-2 text-sm text-muted-foreground">
            {text.noMatches}
          </p>
        ) : (
          <div
            data-testid="other-projects-list"
            className={cn('repositoryListScroll min-h-0 flex-1', scrollbarVisibility === 'visible' ? 'repositoryListScroll--visible' : 'repositoryListScroll--hidden')}
          >
            {children}
          </div>
        )}
      </>
    </div>
  )
}
