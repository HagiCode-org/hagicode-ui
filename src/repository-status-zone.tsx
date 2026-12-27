import { LayoutGroup, motion, useReducedMotion } from 'framer-motion'
import { AlertCircle, GitBranch, RefreshCw } from 'lucide-react'
import { useEffect, useId, useState, type CSSProperties, type MouseEvent, type ReactNode } from 'react'
import { Badge } from './badge.js'
import { Button } from './button.js'
import { RepositoryMoreDisclosure } from './repository-more-disclosure.js'
import { StandardActionButton } from './standard-action-button.js'
import { useSuperCommitRowCue, superCommitRowCueLabels, type SuperCommitRowCueController, type SuperCommitRowCueLabels } from './super-commit-row-cue.js'
import { cn } from './utils.js'

/** One repository line. The app sorts them, decides which stay visible and draws the status mark and the icon. */
export interface RepositoryStatusZoneRow {
  /** Identifies the row, also for the double-click cue. */
  key: string
  /** The repository's folder name, set as `data-repository-row`. */
  name: string
  /** The name shown. */
  label: string
  branch?: string | null
  /** The dirty and sync mark. */
  status: ReactNode
  icon?: ReactNode
  /** A short tag after the label. `project` layout, rows other than the first. */
  badge?: string | null
  /** The owning project: a caption and part of the spoken name. `merged` layout. */
  owner?: { id: string; name: string }
  /** The shared hover pill sits on this row. */
  highlighted?: boolean
  /** `merged` layout: the row opens a detail on hover and focus, so it is a tab stop. */
  hasDetail?: boolean
  onEnter?: (element: HTMLDivElement) => void
  onLeave?: () => void
  /** Plays the Super Commit cue on the row. Leave it out for a row with no double-click action. */
  onDoubleClick?: () => Promise<string | void> | string | void
}

export interface RepositoryStatusZoneLabels {
  title: string
  refresh: string
  retry: string
  more: (count: number) => string
  moreSummary: (count: number) => string
  expandAria: (count: number) => string
  collapseAria: (count: number) => string
  cue: SuperCommitRowCueLabels
}

export const repositoryStatusZoneLabels: RepositoryStatusZoneLabels = {
  title: 'Repository status',
  refresh: 'Refresh',
  retry: 'Retry',
  more: (count) => `More (${count})`,
  moreSummary: (count) => `${count} more ${count === 1 ? 'repository' : 'repositories'}`,
  expandAria: (count) => `Show ${count} more ${count === 1 ? 'repository' : 'repositories'}`,
  collapseAria: (count) => `Hide ${count} ${count === 1 ? 'repository' : 'repositories'}`,
  cue: superCommitRowCueLabels,
}

export interface RepositoryStatusZoneProps {
  /** `project`: one main repository with its others under it. `merged`: one flat list across projects. */
  layout?: 'project' | 'merged'
  /** `project` layout: the first row. Without it the zone shows `emptyState`. */
  mainRow?: RepositoryStatusZoneRow | null
  /** Every row, in the order shown once expanded. In the `project` layout these are the rows under `mainRow`. */
  rows: readonly RepositoryStatusZoneRow[]
  /** The rows shown while collapsed. The others are behind the More button. */
  visibleRows: readonly RepositoryStatusZoneRow[]
  isLoading?: boolean
  /** `project` layout only. */
  error?: string | null
  onRetry?: () => void
  onRefresh?: () => void
  isRefreshing?: boolean
  /** Shown when there is no repository. */
  emptyState?: ReactNode
  labels?: RepositoryStatusZoneLabels
  /** Set on the `project` layout's root. */
  'data-tour'?: string
}

const moreClassNames = {
  className: 'rounded-md border border-border/40',
  buttonClassName: 'flex w-full items-center justify-between gap-2.5 rounded-md px-2.5 py-1.5 text-left outline-none transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-primary/40',
  textClassName: 'flex min-w-0 flex-1 flex-col',
  titleClassName: 'text-sm font-medium text-foreground',
  summaryClassName: 'text-xs text-muted-foreground',
  iconClassName: 'text-muted-foreground',
  dataTestId: 'repository-status-more-toggle',
}

/** The press that starts a double click would select the word under the pointer; cancel it so the row text stays unselected. */
function preventDoubleClickSelection(event: MouseEvent) {
  if (event.detail > 1) {
    event.preventDefault()
  }
}

/** Props that make a row react to a double click. Nothing is added when the row has no double-click action. */
function doubleClickProps(row: RepositoryStatusZoneRow, cue: SuperCommitRowCueController) {
  const run = row.onDoubleClick
  return run ? { onMouseDown: preventDoubleClickSelection, onDoubleClick: () => cue.play(row.key, run) } : undefined
}

const rowStyle = (index: number) => ({ '--repo-i': String(index) }) as CSSProperties

/**
 * The hover highlight is one shared pill that glides to whichever row is hovered instead of each row switching its own
 * background on and off. It is a soft accent tint with a hairline ring, so row text keeps its contrast while it moves.
 */
function RowHighlight({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <motion.span
      layoutId="repository-row-highlight"
      aria-hidden="true"
      className="absolute inset-0 -z-10 rounded-md bg-[color-mix(in_oklab,var(--accent)_24%,transparent)] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--accent)_52%,transparent)]"
      transition={reducedMotion ? { duration: 0 } : { type: 'spring', stiffness: 520, damping: 44, mass: 0.7 }}
    />
  )
}

/** The Git status of a project's repositories: rows, a More group, loading, error and empty states. */
export function RepositoryStatusZone({
  layout = 'project',
  mainRow = null,
  rows,
  visibleRows,
  isLoading = false,
  error = null,
  onRetry,
  onRefresh,
  isRefreshing = false,
  emptyState,
  labels = repositoryStatusZoneLabels,
  'data-tour': dataTour,
}: RepositoryStatusZoneProps) {
  const reducedMotion = useReducedMotion() ?? false
  const morePanelId = useId()
  const cue = useSuperCommitRowCue(labels.cue)
  const [isMoreExpanded, setIsMoreExpanded] = useState(false)
  const merged = layout === 'merged'
  const hiddenCount = rows.length - visibleRows.length
  const hasHiddenRows = hiddenCount > 0

  useEffect(() => {
    if (!hasHiddenRows && isMoreExpanded) {
      setIsMoreExpanded(false)
    }
  }, [hasHiddenRows, isMoreExpanded])

  const header = (
    <div className="flex items-center justify-between gap-2">
      <div className="text-sm font-semibold text-foreground">{labels.title}</div>
      {onRefresh ? (
        <Button type="button" variant="ghost" size="sm" data-testid="repository-status-refresh" onClick={onRefresh} disabled={isRefreshing} className="h-7 px-2" title={labels.refresh} aria-label={labels.refresh}>
          <RefreshCw className={cn('h-3.5 w-3.5', isRefreshing && 'animate-spin')} />
        </Button>
      ) : null}
    </div>
  )

  const renderSubRow = (row: RepositoryStatusZoneRow, index: number) => (
    <div
      key={row.key}
      className="kanban-repo-row flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5"
      style={rowStyle(index + 1)}
      data-repository-row={row.name}
      onMouseEnter={(event) => row.onEnter?.(event.currentTarget)}
      onMouseLeave={row.onLeave}
      {...cue.rowProps(row.key)}
      {...doubleClickProps(row, cue)}
    >
      {row.highlighted ? <RowHighlight reducedMotion={reducedMotion} /> : null}
      {row.status}
      <div className="flex-1 min-w-0 flex items-center gap-2">
        {row.icon}
        <span className="text-sm font-medium truncate shrink-0 max-w-[60%]" title={row.label}>
          {row.label}
        </span>
        {row.badge ? (
          <Badge variant="secondary" className="h-4 px-1.5 py-0 text-[0.6875rem] shrink-0">
            {row.badge}
          </Badge>
        ) : null}
        {row.branch ? (
          <span className="flex items-center gap-1 text-xs text-muted-foreground min-w-0">
            <GitBranch className="h-3.5 w-3.5" />
            <span className="truncate max-w-[150px]">{row.branch}</span>
          </span>
        ) : null}
      </div>
      {cue.renderCue(row.key)}
    </div>
  )

  const renderMergedRow = (row: RepositoryStatusZoneRow, index: number) => (
    <div
      key={row.key}
      role="listitem"
      aria-label={row.owner ? `${row.owner.name} · ${row.label}` : row.label}
      className={cn('kanban-repo-row flex min-w-0 items-center gap-2.5 rounded-md px-2 py-1.5', row.hasDetail && 'outline-none focus-visible:ring-2 focus-visible:ring-primary/40', (row.hasDetail || row.onDoubleClick) && 'cursor-pointer')}
      style={rowStyle(index + 1)}
      data-repository-row={row.name}
      data-repository-project={row.owner?.id}
      tabIndex={row.hasDetail ? 0 : undefined}
      onMouseEnter={row.hasDetail ? (event) => row.onEnter?.(event.currentTarget) : undefined}
      onMouseLeave={row.hasDetail ? () => row.onLeave?.() : undefined}
      onFocus={row.hasDetail ? (event) => row.onEnter?.(event.currentTarget) : undefined}
      onBlur={row.hasDetail ? () => row.onLeave?.() : undefined}
      {...cue.rowProps(row.key)}
      {...doubleClickProps(row, cue)}
    >
      {row.highlighted ? <RowHighlight reducedMotion={reducedMotion} /> : null}
      {row.status}
      <div className="flex min-w-0 flex-1 items-center gap-2">
        {row.icon}
        <span className="shrink-0 max-w-[40%] truncate text-sm font-medium" title={row.label}>
          {row.label}
        </span>
        {row.branch ? (
          <span className="flex min-w-0 shrink items-center gap-1 text-xs text-muted-foreground">
            <GitBranch className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate max-w-[150px]" title={row.branch}>
              {row.branch}
            </span>
          </span>
        ) : null}
        {row.owner ? (
          <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground/80" title={row.owner.name}>
            {row.owner.name}
          </span>
        ) : null}
      </div>
      {cue.renderCue(row.key)}
    </div>
  )

  const more = (
    <RepositoryMoreDisclosure
      count={hiddenCount}
      isExpanded={isMoreExpanded}
      panelId={morePanelId}
      label={labels.more(hiddenCount)}
      summary={labels.moreSummary(hiddenCount)}
      ariaLabel={isMoreExpanded ? labels.collapseAria(hiddenCount) : labels.expandAria(hiddenCount)}
      onToggle={() => setIsMoreExpanded((previous) => !previous)}
      {...moreClassNames}
    />
  )

  if (isLoading) {
    return (
      <div className="flex flex-1 flex-col overflow-y-auto">
        {header}
        <div className="space-y-1 mt-1.5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="flex items-center gap-2.5 rounded-md px-2 py-1.5">
              <div className={cn('h-3.5 w-3.5 rounded-full bg-muted', !merged && 'animate-pulse')} />
              <div className="flex-1">
                <div className={cn('h-4 w-2/3 rounded bg-muted', !merged && 'animate-pulse')} />
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  const empty = <div className="py-2 text-muted-foreground">{emptyState}</div>

  if (merged) {
    const shown = isMoreExpanded ? rows : visibleRows

    return (
      <LayoutGroup id={morePanelId}>
        <div>
          {header}
          {rows.length === 0 ? (
            empty
          ) : (
            // isolate: the shared highlight sits below every row's content while it glides between rows
            <div id={morePanelId} role="list" data-testid="repository-status-more-panel" className="relative isolate mt-1 space-y-1">
              {shown.map(renderMergedRow)}
            </div>
          )}

          {hasHiddenRows ? <div className="mt-1">{more}</div> : null}
        </div>
      </LayoutGroup>
    )
  }

  if (error) {
    return (
      <div className="flex flex-1 flex-col overflow-y-auto">
        {header}
        <div className="rounded bg-destructive/10 p-2 mt-1">
          <div className="flex items-center gap-1.5">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <p className="text-xs text-destructive">{error}</p>
            {onRetry ? (
              <StandardActionButton tone="warning" onClick={onRetry} className="h-7 text-xs rounded-md ml-auto" icon={<RefreshCw className="size-3.5" aria-hidden="true" />}>
                {labels.retry}
              </StandardActionButton>
            ) : null}
          </div>
        </div>
      </div>
    )
  }

  if (!mainRow) {
    return (
      <div className="flex flex-1 flex-col overflow-y-auto">
        {header}
        {empty}
      </div>
    )
  }

  return (
    <LayoutGroup id={morePanelId}>
      <div data-tour={dataTour}>
        {header}

        {/* isolate: the shared highlight sits below every row's content while it glides between rows */}
        <div className="relative isolate mt-1">
          <div
            className={cn('kanban-repo-row flex items-center gap-2.5 rounded-md px-2 py-1.5', (mainRow.onEnter || mainRow.onDoubleClick) && 'cursor-pointer')}
            style={rowStyle(0)}
            data-repository-row={mainRow.name}
            onMouseEnter={(event) => mainRow.onEnter?.(event.currentTarget)}
            onMouseLeave={() => mainRow.onLeave?.()}
            {...cue.rowProps(mainRow.key)}
            {...doubleClickProps(mainRow, cue)}
          >
            {mainRow.highlighted ? <RowHighlight reducedMotion={reducedMotion} /> : null}
            {mainRow.status}
            <div className="flex-1 min-w-0 flex items-center gap-2">
              {mainRow.icon}
              <span className="text-sm font-medium truncate shrink-0 max-w-[60%]" title={mainRow.label}>
                {mainRow.label}
              </span>
              {mainRow.branch ? (
                <span className="flex items-center gap-1 text-xs text-muted-foreground min-w-0">
                  <GitBranch className="h-3.5 w-3.5" />
                  <span className="truncate max-w-[150px]">{mainRow.branch}</span>
                </span>
              ) : null}
            </div>
            {cue.renderCue(mainRow.key)}
          </div>

          {rows.length > 0 ? (
            <div className="space-y-1">
              {isMoreExpanded ? (
                <div id={morePanelId} data-testid="repository-status-more-panel" className="space-y-1">
                  {rows.map(renderSubRow)}
                </div>
              ) : (
                visibleRows.map(renderSubRow)
              )}

              {hasHiddenRows ? more : null}
            </div>
          ) : null}
        </div>
      </div>
    </LayoutGroup>
  )
}
