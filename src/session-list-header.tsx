import { memo, useEffect, useState, type ReactNode } from 'react'
import { ChevronLeft } from 'lucide-react'

/** How long the sweep over the summary region lasts after the summary changes. */
const SUMMARY_PULSE_MS = 820

export interface SessionListHeaderProps {
  /** Leave it out where the layout names the list elsewhere. */
  title?: ReactNode
  /** The layout switcher, right after the title. */
  switcher?: ReactNode
  /** The create buttons, or the toolbar of a selection. Buttons under a `data-header-button-group` element are drawn at the compact size here. */
  children?: ReactNode
  /** A control on the right edge, outside the summary so a narrow window keeps it. */
  aside?: ReactNode
  /** A wide read-only summary that shows from 1040px; leave it out to drop the region. */
  summary?: ReactNode
  /** Changes whenever what the summary says changes; each change plays one sweep over it. */
  summaryKey?: string
  /** The board layouts: with a summary, a hairline is drawn under its end. */
  isBoard?: boolean
  /** Without it no collapse button shows. */
  onCollapse?: () => void
  collapseLabel?: string
  /** Test id of the summary region. */
  summaryTestId?: string
}

/** The header of a session list: title, layout switcher and actions, then an optional summary. Needs `session-list-header.css`. */
export const SessionListHeader = memo(function SessionListHeader({
  title,
  switcher,
  children,
  aside,
  summary,
  summaryKey = '',
  isBoard = false,
  onCollapse,
  collapseLabel = 'Collapse list',
  summaryTestId = 'session-list-header-summary',
}: SessionListHeaderProps) {
  const hasSummary = summary != null && summary !== false
  const [isPulsing, setIsPulsing] = useState(false)

  useEffect(() => {
    if (!hasSummary) {
      setIsPulsing(false)
      return undefined
    }

    setIsPulsing(true)
    const timeoutId = window.setTimeout(() => setIsPulsing(false), SUMMARY_PULSE_MS)
    return () => window.clearTimeout(timeoutId)
  }, [hasSummary, summaryKey])

  return (
    <div
      className="sessionlist-header-shell relative flex min-h-9 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/70 bg-card/88 px-3 py-1 3xl:min-h-14 3xl:gap-3 3xl:px-4 3xl:py-3"
      data-board={isBoard ? 'true' : 'false'}
      data-summary-active={hasSummary ? 'true' : 'false'}
    >
      {/* Compact tier: the create buttons drop from size-9 to size-7 (same as the other header controls) with 16px icons (The Density Tier Rule); the roomy tier keeps size-9 and 20px. Scoped here so other users of the same buttons keep their size. */}
      <div className="relative z-10 flex min-w-0 flex-1 flex-wrap items-center gap-2 [&_[data-header-button-group]_button]:size-7 [&_[data-header-button-group]_button_svg]:size-4 3xl:[&_[data-header-button-group]_button]:size-9 3xl:[&_[data-header-button-group]_button_svg]:size-5">
        {title ? <h2 className="shrink-0 font-semibold text-sm">{title}</h2> : null}
        {switcher}
        {children}
      </div>
      {/* Right edge, directly before the summary. Outside the summary region so it stays reachable below 760px, where that region is hidden. */}
      {aside ? <div className="relative z-10 ml-auto flex shrink-0 items-center">{aside}</div> : null}
      {/* Mounted from 760px, but the content only shows from 1040px. Cancel this region's flex gap while it is hidden so the control before it keeps the right edge. */}
      {hasSummary && (
        <div
          className="sessionlist-header-summary-region relative z-10 min-w-0 max-w-[min(920px,72vw)] flex-[0_1_auto] self-stretch items-stretch justify-end gap-0 overflow-hidden flex -my-1 3xl:-my-3"
          data-testid={summaryTestId}
          data-pulse={isPulsing ? 'true' : 'false'}
        >
          <div className="hidden w-[236px] flex-none items-stretch justify-end overflow-hidden min-[1040px]:flex">{summary}</div>
        </div>
      )}
      {/* Only mounted when it has content: an empty flex item still adds a gap, which would inset the right edge. */}
      {onCollapse && (
        <div className="relative z-10 flex items-center gap-1">
          <button
            onClick={onCollapse}
            aria-label={collapseLabel}
            className="flex h-7 w-7 items-center justify-center rounded hover:bg-muted 3xl:h-8 3xl:w-8 transition-colors focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  )
})
