import { Eraser } from 'lucide-react'
import { Button } from './button.js'
import { cn } from './utils.js'

export interface ScopeSummaryLineProps {
  /** One phrase per thing in scope, such as `web: 2 edit · 1 reference`. */
  lines: readonly string[]
  /** What the line is called, before the phrases. */
  title?: string
  /** Empties the scope selection. Passed only while there is a selection to empty; the button sits right after the counts. */
  onClear?: () => void
  clearDisabled?: boolean
  clearLabel?: string
  className?: string
  /** Set on the line itself, for a guided tour. */
  'data-tour'?: string
}

/**
 * A scope summary that stays on one line and truncates; the full text is in its title. It draws no border of its own and
 * is omitted when nothing is selected and there is nothing to clear.
 */
export function ScopeSummaryLine({ lines, title = 'Scope', onClear, clearDisabled = false, clearLabel = 'Clear selection', className, 'data-tour': dataTour }: ScopeSummaryLineProps) {
  if (lines.length === 0 && !onClear) {
    return null
  }

  const text = lines.join('  ·  ')
  const summary =
    lines.length > 0 ? (
      <p data-testid="scope-summary-line" data-tour={dataTour} title={text} className={cn('min-w-0 truncate text-xs leading-5 text-muted-foreground', !onClear && className)}>
        <span className="font-medium text-foreground">{title}:</span> {text}
      </p>
    ) : null
  if (!onClear) {
    return summary
  }

  // The counts truncate; the button never does, so it stays reachable beside a long summary.
  return (
    <div className={cn('flex min-w-0 items-center gap-x-3', className)} data-testid="scope-summary">
      {summary}
      <Button type="button" variant="outline" size="sm" className="h-7 shrink-0 px-2 text-xs" onClick={onClear} disabled={clearDisabled} data-testid="scope-clear-selection">
        <Eraser aria-hidden="true" />
        {clearLabel}
      </Button>
    </div>
  )
}
