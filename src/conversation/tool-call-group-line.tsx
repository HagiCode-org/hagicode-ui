import React from 'react'
import { ChevronRight, X } from 'lucide-react'
import { useUiText } from '../ui-text.js'
import { cn } from '../utils.js'
import { ROW_BUTTON_CLASS_NAME } from './tool-ledger-row.js'

export interface ToolCallGroupLineProps {
  /** How many calls the group holds. */
  count: number
  failedCount?: number
  runningCount?: number
  expanded: boolean
  onToggle: () => void
  /** The call the folded line names: the one still running, otherwise the latest. */
  current?: {
    /** Its glyph, such as `ToolKindGlyph`. */
    glyph: React.ReactNode
    name: string
    target?: string
  }
  'data-tour'?: string
}

/**
 * The tool calls of one turn as one line: how many, anything failed or running, and the call it is on. Place it in a
 * size container (`@container`): below 24rem the status words drop to their marks and the call's target hides; below
 * 18rem only the call's glyph stays.
 *
 * Text: `UiTextProvider`.
 */
export const ToolCallGroupLine: React.FC<ToolCallGroupLineProps> = ({ count, failedCount = 0, runningCount = 0, expanded, onToggle, current, 'data-tour': dataTour }) => {
  const t = useUiText()
  const callCountLabel = t('chat.toolCalls.callCountAriaLabel', { count })

  return (
    <button type="button" data-tour={dataTour} aria-expanded={expanded} aria-label={t('chat.toolCalls.groupedHeaderAriaLabel', { count })} onClick={onToggle} className={ROW_BUTTON_CLASS_NAME}>
      <ChevronRight className={cn('size-3 shrink-0 transition-transform duration-150', expanded ? 'rotate-90' : undefined)} strokeWidth={1.75} aria-hidden="true" />
      <span aria-label={callCountLabel} className="shrink-0 font-medium text-foreground/90">
        {callCountLabel}
      </span>
      {failedCount > 0 ? (
        <span className="inline-flex shrink-0 items-center gap-0.5 text-destructive">
          <X className="size-3" strokeWidth={2.25} aria-hidden="true" />
          <span>
            <span className="@max-sm:sr-only">{t('session.toolStatus.failed')} </span>
            <span className="tabular-nums">{failedCount}</span>
          </span>
        </span>
      ) : null}
      {runningCount > 0 ? (
        <span className="inline-flex shrink-0 items-center gap-0.5 text-primary-text">
          <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true">
            <path d="M3.5 2.2v7.6L9.6 6z" fill="currentColor" />
          </svg>
          <span className="@max-sm:sr-only">{t('session.toolStatus.running')}</span>
        </span>
      ) : null}
      {current && !expanded ? (
        <>
          <span className="shrink-0 @max-2xs:hidden" aria-hidden="true">
            ·
          </span>
          {current.glyph}
          <span className="min-w-0 max-w-[45%] truncate font-medium text-foreground/90 @max-2xs:sr-only">{current.name}</span>
          <span className="min-w-0 flex-1 truncate font-mono @max-sm:hidden">{current.target}</span>
        </>
      ) : null}
    </button>
  )
}

/** Under an expanded group that shows only its latest calls: how many there are, and the way to all of them. */
export const ToolCallOverflowNote: React.FC<{ count: number; visibleCount: number; onViewAll: () => void }> = ({ count, visibleCount, onViewAll }) => {
  const t = useUiText()

  return (
    <div className="flex items-center gap-3 px-1 pt-0.5 text-[0.6875rem] leading-4 text-muted-foreground">
      <span>{t('chat.toolCalls.overflowSummary', { count, visibleCount })}</span>
      <button
        type="button"
        onClick={onViewAll}
        className="rounded-sm text-foreground/80 underline underline-offset-2 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={t('chat.toolCalls.viewAllAriaLabel', { count })}
      >
        {t('chat.toolCalls.viewAll')}
      </button>
    </div>
  )
}
