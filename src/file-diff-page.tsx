import type { ReactNode } from 'react'
import { Button } from './button.js'

export interface FileDiffStateMessageProps {
  message: string
  /** The underlying reason of a failure. */
  detail?: string
  /** Makes it a failure with a retry button. */
  onRetry?: () => void
  retryLabel?: string
}

/** What a diff page says when there is no diff to draw: a line, or a failed read with its retry. */
export function FileDiffStateMessage({ message, detail, onRetry, retryLabel = 'Retry' }: FileDiffStateMessageProps) {
  if (!onRetry) return <p>{message}</p>

  return (
    <div className="flex flex-col items-start gap-3">
      <p>{message}</p>
      {detail ? <p className="text-sm text-muted-foreground break-words">{detail}</p> : null}
      <Button type="button" variant="outline" size="sm" onClick={onRetry}>
        {retryLabel}
      </Button>
    </div>
  )
}

export interface FileDiffHeaderProps {
  /** The file's path. */
  title: string
  /** How the file changed, shown beside the path. */
  status?: string
  /** The line totals and what they are measured against, already worded. */
  totals?: { added: string; removed: string; note: string }
  /** The toggles of the view, such as `OptionToggle`s. */
  children?: ReactNode
}

/** The header of a one-file diff page: path, status, added and removed totals and the view's toggles. Needs `file-diff-page.css`. */
export function FileDiffHeader({ title, status, totals, children }: FileDiffHeaderProps) {
  return (
    <header className="flex flex-col gap-2 border-b border-border pb-3">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h1 className="min-w-0 break-all text-lg font-semibold">{title}</h1>
        {status ? <span className="rounded-md border border-border px-2 py-0.5 text-xs text-muted-foreground">{status}</span> : null}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        {totals ? (
          <p>
            <span className="file-diff-total-added">{totals.added}</span> <span className="file-diff-total-removed">{totals.removed}</span>
            {' · '}
            {totals.note}
          </p>
        ) : (
          <span />
        )}
        <div className="flex flex-wrap items-center gap-3">{children}</div>
      </div>
    </header>
  )
}
