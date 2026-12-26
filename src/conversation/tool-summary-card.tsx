import type { ComponentProps, ReactNode } from 'react'
import { cn } from '../utils.js'

/** Class names that carry the state of the call, so the card itself knows no statuses. */
export interface ToolSummaryCardTone {
  container?: string
  interactive?: string
  summary?: string
  meta?: string
}

export interface ToolSummaryCardProps extends Omit<ComponentProps<'button'>, 'title' | 'type' | 'children'> {
  icon: ReactNode
  /** Background of the icon tile. */
  iconColor: string
  /** The tool's name. Not shown in the compact card. */
  title: string
  /** A second line under the name, such as the server that provides the tool. Not shown in the compact card. */
  subtitle?: string
  /** Status badge beside the name. Not shown in the compact card. */
  badge?: ReactNode
  /** The summary; the compact card shows it on one line. */
  summary: string
  /** Tooltip of the summary, when there is more than `summary` carries. Default: `summary`. */
  summaryTitle?: string
  /** The summary as the lines the full card draws; each is cut to one line. Default: `summary` split at newlines. */
  lines?: readonly string[]
  summaryRole?: string
  time: { display: string; full: string }
  /** What clicking shows, after the time. Not shown in the compact card. */
  hint?: ReactNode
  hintClassName?: string
  /** A thumbnail or other media under the summary. */
  media?: ReactNode
  tone?: ToolSummaryCardTone
  compact?: boolean
}

const CARD = 'group flex w-full max-w-full flex-col rounded-xl border text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2'
const TILE = 'flex size-8 shrink-0 items-center justify-center rounded-lg text-sm text-primary-foreground shadow-sm'

/** One tool call as a clickable card: what ran, how it went, a short summary and when. */
export function ToolSummaryCard({
  icon,
  iconColor,
  title,
  subtitle,
  badge,
  summary,
  summaryTitle = summary,
  lines = summary.split('\n'),
  summaryRole,
  time,
  hint,
  hintClassName,
  media,
  tone = {},
  compact = false,
  className,
  ...props
}: ToolSummaryCardProps) {
  if (compact) {
    return (
      <button type="button" className={cn(CARD, 'gap-2 px-3 py-2', tone.container, tone.interactive, className)} {...props}>
        <span className="flex w-full min-w-0 items-center gap-3">
          <span className={TILE} style={{ backgroundColor: iconColor }} aria-hidden="true">
            {icon}
          </span>

          <span className={cn('min-w-0 flex-1 truncate text-sm', tone.summary)} title={summaryTitle} role={summaryRole}>
            {summary.replace(/\s+/g, ' ').trim()}
          </span>

          <span className={cn('shrink-0 text-[0.6875rem] leading-4', tone.meta)} title={time.full}>
            {time.display}
          </span>
        </span>

        {media}
      </button>
    )
  }

  return (
    <button type="button" className={cn(CARD, 'p-3', tone.container, tone.interactive, className)} {...props}>
      <span className="flex items-start gap-3">
        <span className={cn('mt-0.5', TILE)} style={{ backgroundColor: iconColor }} aria-hidden="true">
          {icon}
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-start justify-between gap-2">
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-semibold text-foreground">{title}</span>
              {subtitle && (
                <span className="block truncate font-mono text-[0.6875rem] text-muted-foreground" title={subtitle}>
                  {subtitle}
                </span>
              )}
            </span>
            {badge}
          </span>

          <span className={cn('mt-2 block text-sm leading-5', tone.summary)} title={summaryTitle} role={summaryRole}>
            {lines.map((line, index) => (
              <span key={index} className="block truncate whitespace-nowrap">
                {line}
              </span>
            ))}
          </span>

          {media}

          <span className={cn('mt-3 flex flex-wrap items-center gap-2 text-[0.6875rem] leading-4', tone.meta)} title={time.full}>
            <span>{time.display}</span>
            {hint ? (
              <>
                <span aria-hidden="true">•</span>
                <span className={hintClassName}>{hint}</span>
              </>
            ) : null}
          </span>
        </span>
      </span>
    </button>
  )
}
