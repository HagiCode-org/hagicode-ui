import type { ReactNode } from 'react'
import { ChevronRight } from 'lucide-react'
import { AccessZones, accessZoneCardClasses, useAccessZoneFeedback } from './access-zones.js'
import { Button } from './button.js'
import type { RepositoryAccess } from './repository-scope.js'
import { cn } from './utils.js'

export interface OtherProjectLabels {
  referenceAll: string
  editAll: string
  clear: string
  loading: string
  loadFailed: string
  retry: string
  noRepositories: string
  noMatches: string
}

const ROW_LABELS: OtherProjectLabels = {
  referenceAll: 'Reference all',
  editAll: 'Edit all',
  clear: 'Clear',
  loading: 'Loading repositories…',
  loadFailed: 'Repositories could not be loaded.',
  retry: 'Retry',
  noRepositories: 'This project has no repositories.',
  noMatches: 'No repositories match.',
}

export interface OtherProjectRowProps {
  projectId: string
  name: string
  path: string
  /** The project's icon at 20px. It flies to and from the All overview as `project:<id>`. */
  icon: ReactNode
  /** What the project is in scope as, such as "Whole project" or "2 edit · 1 reference". */
  modeLabel?: string | null
  /** The access of the project's own "all repositories" scope, or null. */
  scopeAccess?: RepositoryAccess | null
  /** Called with a permission for every repository, and with null to clear the project. */
  onScopeChange: (access: RepositoryAccess | null) => void
  /** The project is in scope, so Clear does something. */
  canClear?: boolean
  expanded: boolean
  onToggleExpanded: () => void
  disabled?: boolean
  loading?: boolean
  failed?: boolean
  onRetry: () => void
  /** How many repositories the project has. */
  repositoryCount: number
  /** How many of them `children` draws, after the search and filters. */
  visibleCount: number
  /** The repositories, each usually in an `OtherProjectRepository`. Drawn while expanded. */
  children?: ReactNode
  labels?: Partial<OtherProjectLabels>
}

/** One project of the other-projects picker: its header actions and, when open, its repository list. */
export function OtherProjectRow({
  projectId,
  name,
  path,
  icon,
  modeLabel,
  scopeAccess = null,
  onScopeChange,
  canClear = false,
  expanded,
  onToggleExpanded,
  disabled = false,
  loading = false,
  failed = false,
  onRetry,
  repositoryCount,
  visibleCount,
  children,
  labels,
}: OtherProjectRowProps) {
  const text = { ...ROW_LABELS, ...labels }
  const listId = `other-project-repositories-${projectId}`

  return (
    <section data-testid={`other-project-row-${projectId}`} aria-label={name} className="min-w-0 border-b border-border/60 py-2 last:border-b-0">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onToggleExpanded}
          aria-expanded={expanded}
          aria-controls={listId}
          data-testid={`other-project-toggle-${projectId}`}
          className="flex min-w-0 flex-1 items-center gap-2 rounded-md py-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ChevronRight aria-hidden="true" className={cn('size-4 shrink-0 text-muted-foreground transition-transform motion-reduce:transition-none', expanded && 'rotate-90')} />
          <span className="inline-flex shrink-0" data-flight-key={`project:${projectId}`}>
            {icon}
          </span>
          <span className="min-w-0 truncate text-sm font-medium text-foreground">{name}</span>
          <span className="min-w-0 truncate font-mono text-[0.6875rem] text-muted-foreground">{path}</span>
        </button>

        {modeLabel ? (
          <span data-testid={`other-project-mode-${projectId}`} className="shrink-0 rounded-full border border-border/70 px-2 py-0.5 text-[0.6875rem] text-muted-foreground">
            {modeLabel}
          </span>
        ) : null}

        <div className="flex shrink-0 flex-wrap items-center gap-1">
          <Button
            type="button"
            size="sm"
            variant={scopeAccess === 'read' ? 'secondary' : 'ghost'}
            disabled={disabled}
            aria-pressed={scopeAccess === 'read'}
            data-testid={`other-project-reference-all-${projectId}`}
            onClick={() => onScopeChange(scopeAccess === 'read' ? null : 'read')}
            className="h-7 px-2 text-xs"
          >
            {text.referenceAll}
          </Button>
          <Button
            type="button"
            size="sm"
            variant={scopeAccess === 'write' ? 'secondary' : 'ghost'}
            disabled={disabled}
            aria-pressed={scopeAccess === 'write'}
            data-testid={`other-project-edit-all-${projectId}`}
            onClick={() => onScopeChange(scopeAccess === 'write' ? null : 'write')}
            className="h-7 px-2 text-xs"
          >
            {text.editAll}
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={disabled || !canClear}
            data-testid={`other-project-clear-${projectId}`}
            onClick={() => onScopeChange(null)}
            className="h-7 px-2 text-xs"
          >
            {text.clear}
          </Button>
        </div>
      </div>

      {expanded ? (
        <div id={listId} className="mt-2 min-w-0 space-y-1 pl-5">
          {loading && repositoryCount === 0 ? (
            <p role="status" className="px-2 py-1 text-xs text-muted-foreground">
              {text.loading}
            </p>
          ) : null}
          {failed ? (
            <div role="alert" className="flex flex-wrap items-center gap-2 px-2 py-1 text-xs text-destructive">
              <span>{text.loadFailed}</span>
              <Button type="button" size="sm" variant="outline" className="h-6 px-2 text-xs" onClick={onRetry}>
                {text.retry}
              </Button>
            </div>
          ) : null}
          {!loading && !failed && repositoryCount === 0 ? <p className="px-2 py-1 text-xs text-muted-foreground">{text.noRepositories}</p> : null}
          {visibleCount === 0 && repositoryCount > 0 ? <p className="px-2 py-1 text-xs text-muted-foreground">{text.noMatches}</p> : null}
          {children}
        </div>
      ) : null}
    </section>
  )
}

export interface OtherProjectRepositoryProps {
  path: string
  access: RepositoryAccess | null
  /** The repository itself, usually a `RepositoryRow`. */
  children: ReactNode
  editBadge?: string
  referenceBadge?: string
}

/** A repository of another project, with a 2px outline and a text badge when selected, so the state never rests on colour. */
export function OtherProjectRepository({ path, access, children, editBadge = 'Edit', referenceBadge = 'Reference' }: OtherProjectRepositoryProps) {
  const badge = access === 'write' ? editBadge : access === 'read' ? referenceBadge : null

  return (
    <div
      data-testid="other-project-repository"
      data-repository-path={path}
      data-access={access ?? 'none'}
      className={cn(
        'flex min-w-0 items-center gap-2 rounded-lg transition-shadow motion-reduce:transition-none',
        access === 'write' && 'outline outline-2 -outline-offset-2 outline-[var(--repo-access-write)]',
        access === 'read' && 'outline outline-2 -outline-offset-2 outline-[var(--repo-access-read)]',
      )}
    >
      <div className="min-w-0 flex-1">{children}</div>
      {badge ? (
        <span data-testid="other-project-repository-badge" className="mr-2 shrink-0 rounded-full border border-border/70 px-2 py-0.5 text-[0.6875rem] font-medium text-foreground">
          {badge}
        </span>
      ) : null}
    </div>
  )
}

export interface OtherProjectCardLabels {
  reference: string
  edit: string
  wholeProject: string
  referenceBadge: string
  editBadge: string
}

const CARD_LABELS: OtherProjectCardLabels = {
  reference: 'Reference',
  edit: 'Edit',
  wholeProject: 'Whole project',
  referenceBadge: 'Reference',
  editBadge: 'Edit',
}

export interface OtherProjectCardProps {
  projectId: string
  name: string
  /** The project's icon at 24px. It flies to and from the All overview as `project:<id>`. */
  icon: ReactNode
  access: RepositoryAccess | null
  onAccessChange: (access: RepositoryAccess | null) => void
  disabled?: boolean
  showActionHints?: boolean
  labels?: Partial<OtherProjectCardLabels>
}

/** A project with no repositories of its own to list: one card that references or edits the whole of it. Needs `repository-card.css`. */
export function OtherProjectCard({ projectId, name, icon, access, onAccessChange, disabled = false, showActionHints = false, labels }: OtherProjectCardProps) {
  const text = { ...CARD_LABELS, ...labels }
  const { sweep, play } = useAccessZoneFeedback()
  const isRead = access === 'read'
  const isWrite = access === 'write'
  const isSelected = access !== null
  const badge = isWrite ? text.editBadge : isRead ? text.referenceBadge : null
  const choose = (side: RepositoryAccess) => {
    play(side)
    onAccessChange(access === side ? null : side)
  }

  return (
    <div
      data-testid={`other-project-card-${projectId}`}
      role="group"
      aria-label={name}
      className={cn(
        'monospecs-repository-card relative flex min-w-0 items-center gap-3 rounded-lg',
        `monospecs-repository-card--${access ?? 'neutral'}`,
        isSelected && 'monospecs-repository-card--selected outline outline-2 -outline-offset-2',
        isSelected && isWrite && 'outline-[var(--repo-access-write)]',
        isSelected && isRead && 'outline-[var(--repo-access-read)]',
        disabled && 'monospecs-repository-card--disabled',
        ...accessZoneCardClasses({ showActionHints, isSelected, disabled }),
      )}
    >
      <AccessZones
        testIdPrefix={`other-project-card-${projectId}`}
        disabled={disabled}
        showActionHints={showActionHints}
        isSelected={isSelected}
        sweep={sweep}
        read={{ pressed: isRead, onClick: () => choose('read'), label: `${name}: ${text.reference}`, tooltip: text.reference, testId: `other-project-reference-${projectId}` }}
        write={{ pressed: isWrite, onClick: () => choose('write'), label: `${name}: ${text.edit}`, tooltip: text.edit, testId: `other-project-edit-${projectId}` }}
      />
      <div className="monospecs-repository-card__content min-w-0 flex-1">
        <div className="monospecs-repository-card__icon">
          <span className="inline-flex shrink-0" data-flight-key={`project:${projectId}`}>
            {icon}
          </span>
        </div>
        <div className="monospecs-repository-card__text min-w-0">
          <div className="monospecs-repository-card__name truncate">{name}</div>
          <div className="monospecs-repository-card__path truncate">{text.wholeProject}</div>
        </div>
        <div className="monospecs-repository-card__badges">{badge ? <div className="monospecs-repository-card__badge">{badge}</div> : null}</div>
      </div>
    </div>
  )
}
