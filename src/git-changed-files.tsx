import { useMemo, useState, type ComponentProps } from 'react'
import { RefreshCw } from 'lucide-react'
import { StandardActionButton } from './standard-action-button.js'
import { cn } from './utils.js'

export type GitChangeReason = 'modified' | 'added' | 'deleted' | 'renamed' | 'copied' | 'typeChanged' | 'untracked' | 'conflicted'

export interface GitChangedEntry {
  path: string
  originalPath?: string | null
  stagedReason?: GitChangeReason | null
  unstagedReason?: GitChangeReason | null
}

export type GitChangedFilesState =
  | { phase: 'loading' }
  /** `message` says why the read failed, in the app's words. */
  | { phase: 'error'; message: string }
  | { phase: 'ready'; entries: readonly GitChangedEntry[]; truncated?: boolean; totalCount?: number }

export interface GitChangedFilesLabels {
  title: string
  summary: (count: number) => string
  refresh: string
  retry: string
  loading: string
  empty: string
  truncated: (shown: number, total: number | undefined) => string
  spectrum: string
  sideFilter: string
  sides: { all: string; staged: string; unstaged: string }
  reasons: Record<GitChangeReason, string>
  sortLabel: string
  sort: { priority: string; path: string; extension: string }
  priorityHint: string
  noMatches: string
  clearFilters: string
  renamedFrom: (path: string) => string
}

const DEFAULT_LABELS: GitChangedFilesLabels = {
  title: 'Changed files',
  summary: (count) => `${count} files`,
  refresh: 'Refresh',
  retry: 'Retry',
  loading: 'Reading changed files',
  empty: 'No changed files.',
  truncated: (shown, total) => `Showing ${shown} of ${total} files.`,
  spectrum: 'Changes by kind',
  sideFilter: 'Staged or unstaged',
  sides: { all: 'All', staged: 'Staged', unstaged: 'Unstaged' },
  reasons: { modified: 'Modified', added: 'Added', deleted: 'Deleted', renamed: 'Renamed', copied: 'Copied', typeChanged: 'Type changed', untracked: 'Untracked', conflicted: 'Conflicted' },
  sortLabel: 'Sort',
  sort: { priority: 'Priority', path: 'Path', extension: 'Extension' },
  priorityHint: 'Conflicts and deletions first',
  noMatches: 'No files match these filters.',
  clearFilters: 'Clear filters',
  renamedFrom: (path) => `Renamed from ${path}`,
}

export interface GitChangedFilesProps {
  state: GitChangedFilesState
  /** Reads the files again. */
  onRefresh: () => void
  labels?: Partial<GitChangedFilesLabels>
  /** Attributes of the section, such as a guided-tour anchor. */
  sectionProps?: ComponentProps<'section'> & { [key: `data-${string}`]: string | undefined }
}

type ChangedSide = 'staged' | 'unstaged'
type SideFilter = 'all' | ChangedSide
type SortMode = 'priority' | 'path' | 'extension'

/** One changed file. A file with both a staged and an unstaged change is one row with both slots filled. */
interface ChangedFile {
  key: string
  path: string
  dir: string
  name: string
  extension: string
  originalPath: string | null
  staged: GitChangeReason | null
  unstaged: GitChangeReason | null
}

/** Most urgent first: a conflict blocks a commit, a deletion is hardest to undo, an untracked file is the quietest. */
const PRIORITY_ORDER: GitChangeReason[] = ['conflicted', 'deleted', 'typeChanged', 'modified', 'added', 'renamed', 'copied', 'untracked']
const SIDES: ChangedSide[] = ['staged', 'unstaged']
const SORT_MODES: SortMode[] = ['priority', 'path', 'extension']

type Tone = 'success' | 'warning' | 'error' | 'info' | 'neutral'

/** Git's own status letters, so a reader who knows `git status -s` reads the list without the legend. */
const REASON_GLYPH: Record<GitChangeReason, string> = {
  modified: 'M',
  added: 'A',
  deleted: 'D',
  renamed: 'R',
  copied: 'C',
  typeChanged: 'T',
  untracked: '?',
  conflicted: '!',
}

const REASON_TONE: Record<GitChangeReason, Tone> = {
  added: 'success',
  modified: 'warning',
  typeChanged: 'warning',
  deleted: 'error',
  conflicted: 'error',
  renamed: 'info',
  copied: 'info',
  untracked: 'neutral',
}

// Tone classes read the validation tokens, which every theme already checks for contrast on its surfaces.
const TONE_CLASS: Record<Tone, string> = {
  success: 'border-[var(--validation-success-border)] bg-[var(--validation-success-bg)] text-[var(--validation-success-text)]',
  warning: 'border-[var(--validation-warning-border)] bg-[var(--validation-warning-bg)] text-[var(--validation-warning-text)]',
  error: 'border-[var(--validation-error-border)] bg-[var(--validation-error-bg)] text-[var(--validation-error-text)]',
  info: 'border-[var(--validation-info-border)] bg-[var(--validation-info-bg)] text-[var(--validation-info-text)]',
  neutral: 'border-border bg-muted/60 text-muted-foreground',
}

const TONE_TEXT_CLASS: Record<Tone, string> = {
  success: 'text-[var(--validation-success-text)]',
  warning: 'text-[var(--validation-warning-text)]',
  error: 'text-[var(--validation-error-text)]',
  info: 'text-[var(--validation-info-text)]',
  neutral: 'text-muted-foreground',
}

const TONE_BORDER_CLASS: Record<Tone, string> = {
  success: 'border-[var(--validation-success-border)]',
  warning: 'border-[var(--validation-warning-border)]',
  error: 'border-[var(--validation-error-border)]',
  info: 'border-[var(--validation-info-border)]',
  neutral: 'border-border',
}

const segmentButtonClass =
  'inline-flex h-7 items-center gap-1.5 rounded-md border px-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'
const idleControlClass = 'border-transparent text-muted-foreground hover:bg-muted hover:text-foreground'
const activeControlClass = 'border-border bg-muted text-foreground'

function priorityOf(reason: GitChangeReason) {
  return PRIORITY_ORDER.indexOf(reason)
}

function splitPath(path: string) {
  const slash = path.lastIndexOf('/')
  return slash < 0 ? { dir: '', name: path } : { dir: path.slice(0, slash + 1), name: path.slice(slash + 1) }
}

function extensionOf(name: string) {
  const dot = name.lastIndexOf('.')
  return dot > 0 ? name.slice(dot + 1).toLowerCase() : ''
}

function toFiles(entries: readonly GitChangedEntry[]): ChangedFile[] {
  return entries
    .filter((entry) => entry.stagedReason || entry.unstagedReason)
    .map((entry, index) => {
      const { dir, name } = splitPath(entry.path)
      return {
        key: `${index}:${entry.path}`,
        path: entry.path,
        dir,
        name,
        extension: extensionOf(name),
        originalPath: entry.originalPath ?? null,
        staged: entry.stagedReason ?? null,
        unstaged: entry.unstagedReason ?? null,
      }
    })
}

/** The reasons of a file on the sides the staged filter leaves visible. */
function visibleReasons(file: ChangedFile, side: SideFilter): GitChangeReason[] {
  const reasons: Array<GitChangeReason | null> = side === 'staged' ? [file.staged] : side === 'unstaged' ? [file.unstaged] : [file.staged, file.unstaged]
  return reasons.filter((reason): reason is GitChangeReason => reason !== null)
}

function mostUrgent(reasons: GitChangeReason[]) {
  return Math.min(...reasons.map(priorityOf))
}

const comparePath = (a: ChangedFile, b: ChangedFile) => a.path.localeCompare(b.path, undefined, { numeric: true, sensitivity: 'base' })

function sortFiles(files: ChangedFile[], mode: SortMode, side: SideFilter) {
  const sorted = [...files]
  if (mode === 'path') {
    return sorted.sort(comparePath)
  }
  if (mode === 'extension') {
    // Files without an extension close the list; within one extension the path decides.
    return sorted.sort((a, b) => (a.extension || '￿').localeCompare(b.extension || '￿') || comparePath(a, b))
  }
  // Priority: the most urgent reason first, then files that still have unstaged work (they need a decision), then path.
  return sorted.sort(
    (a, b) =>
      mostUrgent(visibleReasons(a, side)) - mostUrgent(visibleReasons(b, side)) ||
      Number(b.unstaged !== null) - Number(a.unstaged !== null) ||
      comparePath(a, b),
  )
}

/**
 * The changed files of one repository: a spectrum bar that counts the files by kind and filters by it, a staged or
 * unstaged filter, three sort orders and one row per file with a staged and an unstaged slot. Reading the files stays in
 * the app, which keys this view by repository so the filters start fresh.
 */
export function GitChangedFiles({ state, onRefresh, labels, sectionProps }: GitChangedFilesProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const [reasonFilter, setReasonFilter] = useState<GitChangeReason | null>(null)
  const [sideFilter, setSideFilter] = useState<SideFilter>('all')
  const [sortMode, setSortMode] = useState<SortMode>('priority')

  const files = useMemo(() => (state.phase === 'ready' ? toFiles(state.entries) : []), [state])

  // Files with something to show on the chosen side; the spectrum counts these, whatever the reason filter says.
  const sideFiles = useMemo(() => files.filter((file) => visibleReasons(file, sideFilter).length > 0), [files, sideFilter])
  const spectrum = PRIORITY_ORDER.map((reason) => ({ reason, count: sideFiles.filter((file) => visibleReasons(file, sideFilter).includes(reason)).length })).filter(
    (segment) => segment.count > 0,
  )
  const sideCounts = { all: files.length, staged: files.filter((file) => file.staged).length, unstaged: files.filter((file) => file.unstaged).length }
  const visibleFiles = useMemo(
    () => sortFiles(sideFiles.filter((file) => reasonFilter === null || visibleReasons(file, sideFilter).includes(reasonFilter)), sortMode, sideFilter),
    [sideFiles, sideFilter, reasonFilter, sortMode],
  )

  const clearFilters = () => {
    setReasonFilter(null)
    setSideFilter('all')
  }

  const sideLabel = (side: ChangedSide) => text.sides[side]
  const reasonLabel = (reason: GitChangeReason) => text.reasons[reason]

  /** One cell of the staged or unstaged column. Staged is a solid chip, unstaged a dashed one, so the two read apart without colour. */
  const renderSlot = (side: ChangedSide, reason: GitChangeReason | null) => {
    if (!reason) {
      return <span aria-hidden="true" className="inline-block h-5 w-5 shrink-0 rounded-sm border border-dashed border-border/40" />
    }
    const label = `${sideLabel(side)}: ${reasonLabel(reason)}`
    return (
      <span
        role="img"
        aria-label={label}
        title={label}
        data-side={side}
        data-reason={reason}
        className={cn(
          'inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border font-mono text-[0.6875rem] font-semibold leading-none',
          side === 'staged' ? TONE_CLASS[REASON_TONE[reason]] : cn('border-dashed bg-transparent', TONE_TEXT_CLASS[REASON_TONE[reason]], TONE_BORDER_CLASS[REASON_TONE[reason]]),
        )}
      >
        {REASON_GLYPH[reason]}
      </span>
    )
  }

  return (
    <section className="space-y-3 rounded-xl border bg-card/80 p-4" aria-label={text.title} data-testid="git-changed-files-panel" {...sectionProps}>
      <div className="flex items-center justify-between gap-2">
        <h4 className="flex items-baseline gap-2 text-sm font-medium text-foreground">
          {text.title}
          {state.phase === 'ready' && files.length > 0 ? (
            <span className="font-mono text-xs font-normal tabular-nums text-muted-foreground" data-testid="git-changed-files-summary">
              {text.summary(files.length)}
            </span>
          ) : null}
        </h4>
        {state.phase === 'ready' ? (
          <StandardActionButton
            size="sm"
            tone="neutral"
            onClick={onRefresh}
            data-testid="git-changed-files-refresh"
            icon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
          >
            {text.refresh}
          </StandardActionButton>
        ) : null}
      </div>

      {state.phase === 'loading' ? (
        <p role="status" className="text-sm text-muted-foreground">
          {text.loading}
        </p>
      ) : null}

      {state.phase === 'error' ? (
        <div className="flex flex-col items-start gap-2">
          <p role="alert" className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-xs text-destructive">
            {state.message}
          </p>
          <StandardActionButton size="sm" tone="warning" onClick={onRefresh} data-testid="git-changed-files-retry" icon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}>
            {text.retry}
          </StandardActionButton>
        </div>
      ) : null}

      {state.phase === 'ready' && files.length === 0 ? <p className="text-sm text-muted-foreground">{text.empty}</p> : null}

      {state.phase === 'ready' && state.truncated ? (
        <p role="status" className="text-xs text-muted-foreground" data-testid="git-changed-files-truncated">
          {text.truncated(state.entries.length, state.totalCount)}
        </p>
      ) : null}

      {state.phase === 'ready' && files.length > 0 ? (
        <>
          {/* The spectrum: segment width follows the file count, so the repository's mix of changes reads at a glance; a segment is the reason filter. */}
          {spectrum.length > 0 ? (
            <div role="group" aria-label={text.spectrum} className="flex gap-1" data-testid="git-changed-files-spectrum">
              {spectrum.map(({ reason, count }) => {
                const active = reasonFilter === reason
                const label = `${reasonLabel(reason)}: ${count}`
                return (
                  <button
                    key={reason}
                    type="button"
                    aria-pressed={active}
                    aria-label={label}
                    title={label}
                    data-testid={`git-changed-files-reason-${reason}`}
                    onClick={() => setReasonFilter(active ? null : reason)}
                    style={{ flex: `${count} 1 3rem` }}
                    className={cn(
                      'flex h-8 min-w-0 items-center justify-between gap-1.5 rounded-md border px-2 text-xs font-medium transition-[opacity,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                      TONE_CLASS[REASON_TONE[reason]],
                      active ? 'ring-2 ring-foreground/60' : reasonFilter !== null ? 'opacity-50 hover:opacity-100' : 'hover:brightness-95',
                    )}
                  >
                    <span aria-hidden="true" className="font-mono font-semibold">
                      {REASON_GLYPH[reason]}
                    </span>
                    <span aria-hidden="true" className="truncate font-mono tabular-nums">
                      {count}
                    </span>
                  </button>
                )
              })}
            </div>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
            <div role="group" aria-label={text.sideFilter} className="flex items-center gap-1" data-testid="git-changed-files-side-filter">
              {(['all', ...SIDES] as SideFilter[]).map((side) => (
                <button
                  key={side}
                  type="button"
                  aria-pressed={sideFilter === side}
                  data-testid={`git-changed-files-side-${side}`}
                  onClick={() => setSideFilter(side)}
                  className={cn(segmentButtonClass, sideFilter === side ? activeControlClass : idleControlClass)}
                >
                  {side === 'staged' ? (
                    <span aria-hidden="true" className="inline-block h-3 w-3 rounded-sm border border-foreground/60 bg-foreground/25" />
                  ) : side === 'unstaged' ? (
                    <span aria-hidden="true" className="inline-block h-3 w-3 rounded-sm border border-dashed border-foreground/60" />
                  ) : null}
                  {side === 'all' ? text.sides.all : sideLabel(side)}
                  <span className="font-mono tabular-nums text-muted-foreground">{sideCounts[side]}</span>
                </button>
              ))}
            </div>
            <div role="group" aria-label={text.sortLabel} className="flex items-center gap-1" data-testid="git-changed-files-sort">
              <span className="text-xs text-muted-foreground">{text.sortLabel}</span>
              {SORT_MODES.map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={sortMode === mode}
                  title={mode === 'priority' ? text.priorityHint : undefined}
                  data-testid={`git-changed-files-sort-${mode}`}
                  onClick={() => setSortMode(mode)}
                  className={cn(segmentButtonClass, sortMode === mode ? activeControlClass : idleControlClass)}
                >
                  {text.sort[mode]}
                </button>
              ))}
            </div>
          </div>

          {visibleFiles.length === 0 ? (
            <div className="flex flex-col items-start gap-2">
              <p role="status" className="text-sm text-muted-foreground">
                {text.noMatches}
              </p>
              <StandardActionButton size="sm" tone="neutral" onClick={clearFilters} data-testid="git-changed-files-clear-filters">
                {text.clearFilters}
              </StandardActionButton>
            </div>
          ) : (
            <ul className="divide-y rounded-lg border" data-testid="git-changed-files-groups">
              {visibleFiles.map((file) => (
                <li key={file.key} className="flex items-start gap-2 px-2 py-1.5" data-testid="git-changed-file-row" data-path={file.path}>
                  <span className="flex shrink-0 gap-0.5 pt-px">
                    {renderSlot('staged', file.staged)}
                    {renderSlot('unstaged', file.unstaged)}
                  </span>
                  <div className="min-w-0">
                    <p className="break-all font-mono text-xs" title={file.path}>
                      <span className="text-muted-foreground">{file.dir}</span>
                      <span className="font-semibold text-foreground">{file.name}</span>
                    </p>
                    {file.originalPath ? <p className="break-all text-xs text-muted-foreground">{text.renamedFrom(file.originalPath)}</p> : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      ) : null}
    </section>
  )
}
