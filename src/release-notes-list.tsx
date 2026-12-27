import { useState } from 'react'
import { Badge } from './badge.js'
import { Button } from './button.js'
import { cn } from './utils.js'

/** How many entries a section shows before its "show all" toggle. */
export const RELEASE_NOTES_PREVIEW_LIMIT = 5

export interface ReleaseNoteItem {
  /** Shown as a badge; empty for none. */
  scope: string
  description: string
  /** Short commit hash; empty for none. */
  sha: string
  url: string
}

export interface ReleaseNotesGroup {
  name: string
  /** True when the lists were cut short where they were written. */
  truncated?: boolean
  features: readonly ReleaseNoteItem[]
  fixes: readonly ReleaseNoteItem[]
}

export interface ReleaseNotesListLabels {
  empty: string
  truncated: string
  features: string
  fixes: string
  showAll: (count: number) => string
  showLess: string
}

const DEFAULT_LABELS: ReleaseNotesListLabels = {
  empty: 'No features or fixes in this version.',
  truncated: 'This list is incomplete.',
  features: 'Features',
  fixes: 'Fixes',
  showAll: (count) => `Show all ${count}`,
  showLess: 'Show less',
}

export interface ReleaseNotesListProps {
  releaseNotes: { repositories: readonly ReleaseNotesGroup[] }
  /** Entries shown per section until the user expands it. */
  previewLimit?: number
  className?: string
  testId?: string
  labels?: Partial<ReleaseNotesListLabels>
}

/**
 * The features and fixes of one release, by repository, each entry a link to its commit. Long sections collapse to the
 * first few entries, and a release with neither in any repository shows the empty line.
 */
export function ReleaseNotesList({ releaseNotes, previewLimit = RELEASE_NOTES_PREVIEW_LIMIT, className, testId, labels }: ReleaseNotesListProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const repositories = releaseNotes.repositories.filter((repository) => repository.features.length > 0 || repository.fixes.length > 0)

  if (repositories.length === 0) {
    return <p className={cn('text-sm text-muted-foreground', className)}>{text.empty}</p>
  }

  return (
    <div className={cn('space-y-5', className)} data-testid={testId}>
      {repositories.map((repository) => (
        <section key={repository.name} aria-label={repository.name} className="space-y-3">
          <h4 className="text-sm font-semibold text-foreground break-all">{repository.name}</h4>
          {repository.truncated && <p className="text-xs text-muted-foreground">{text.truncated}</p>}
          {repository.features.length > 0 && <NoteSection title={text.features} entries={repository.features} previewLimit={previewLimit} text={text} />}
          {repository.fixes.length > 0 && <NoteSection title={text.fixes} entries={repository.fixes} previewLimit={previewLimit} text={text} />}
        </section>
      ))}
    </div>
  )
}

function NoteSection({ title, entries, previewLimit, text }: { title: string; entries: readonly ReleaseNoteItem[]; previewLimit: number; text: ReleaseNotesListLabels }) {
  const [expanded, setExpanded] = useState(false)
  const collapsible = entries.length > previewLimit
  const visible = collapsible && !expanded ? entries.slice(0, previewLimit) : entries

  return (
    <div className="space-y-1.5">
      <div className="text-xs font-medium text-muted-foreground">{title}</div>
      <ul className="space-y-1.5">
        {visible.map((entry, index) => (
          <li key={`${entry.sha}-${index}`} className="flex items-start gap-2 text-sm">
            {entry.scope && (
              <Badge variant="secondary" className="shrink-0 font-mono text-xs">
                {entry.scope}
              </Badge>
            )}
            <a href={entry.url} target="_blank" rel="noopener noreferrer" className="min-w-0 break-words text-foreground underline-offset-4 hover:underline">
              {entry.description}
            </a>
            {entry.sha && <span className="shrink-0 font-mono text-xs text-muted-foreground">{entry.sha}</span>}
          </li>
        ))}
      </ul>
      {collapsible && (
        <Button variant="ghost" size="sm" aria-expanded={expanded} onClick={() => setExpanded((value) => !value)}>
          {expanded ? text.showLess : text.showAll(entries.length)}
        </Button>
      )}
    </div>
  )
}
