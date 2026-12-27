import { ChevronDown, ChevronUp, Info } from 'lucide-react'
import { Children, isValidElement, memo, useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react'
import { Badge } from './badge.js'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.js'
import { cn } from './utils.js'

/** Tone of a lane's rail, ring and arrival wash. Positive tones only; meaning never changes per theme. */
export type SwimlaneTone = 'proposal' | 'execution' | 'archive'

export interface SwimlaneLabels {
  expand: (title: string) => string
  collapse: (title: string) => string
  /** Shown in a lane with no card. */
  empty: string
}

export const swimlaneLabels: SwimlaneLabels = {
  expand: (title) => `Expand ${title}`,
  collapse: (title) => `Collapse ${title}`,
  empty: 'No sessions',
}

export interface SwimlaneProps {
  title: string
  /** Optional status description, shown in a tooltip on the title so it takes no header space. */
  subtitle?: string
  /** Number of items in the lane. */
  count: number
  /** The cards. Each needs a `key`: the lane remembers which ones it has already shown. */
  children: ReactNode
  /** Whether the lane starts collapsed (stacked layout only). */
  collapsed?: boolean
  onToggleCollapse?: () => void
  /** The new state, for a footer that needs it. */
  onCollapsedChange?: (collapsed: boolean) => void
  tone?: SwimlaneTone
  /** Position of the lane on the board; staggers the power-on sequence. */
  index?: number
  className?: string
  /** A region under the cards, outside the scroll. */
  footer?: ReactNode
  /** The scroll region, the cards' box and the footer's box, for an app that sizes the footer to the free space. */
  scrollRef?: Ref<HTMLDivElement>
  contentRef?: Ref<HTMLDivElement>
  footerRef?: Ref<HTMLDivElement>
  labels?: SwimlaneLabels
  testIds?: { count?: string; title?: string }
  'data-tour'?: string
}

type EntryKind = 'initial' | 'arrival'

/** Cards that show up together (first paint, a refetch) stagger in; one or two arrivals get the wash. */
const ARRIVAL_BATCH_LIMIT = 3

/**
 * Tracks how a lane's count moved so the badge can tick once per change.
 * The first value never ticks: only a change while the lane is on screen is an event.
 */
function useCountDelta(count: number) {
  const previous = useRef(count)
  const [delta, setDelta] = useState<{ key: number; dir: 'up' | 'down' | null }>({ key: 0, dir: null })

  useEffect(() => {
    if (previous.current === count) {
      return
    }
    const dir = count > previous.current ? 'up' : 'down'
    previous.current = count
    setDelta((current) => ({ key: current.key + 1, dir }))
  }, [count])

  return delta
}

type CardEntry = { kind: EntryKind; index: number; settled: boolean }

/**
 * Remembers, per card key, whether the card was there at first paint or arrived later.
 * The decision is made once and kept, so a streaming re-render never restarts an entry animation.
 *
 * The entry animation itself is one-shot: once it has played, `settle` marks the card, and the card renders
 * without `data-entry`. A reorder moves the card's DOM node (`insertBefore`), and a browser restarts every CSS
 * animation on a node it re-inserts, so a card that kept `data-entry` would replay its entry whenever another
 * card jumped past it.
 */
function useCardEntries(keys: string[]) {
  const entries = useRef(new Map<string, CardEntry>())
  const hasMounted = useRef(false)
  const [, setSettledTick] = useState(0)

  useEffect(() => {
    hasMounted.current = true
  }, [])

  const settle = useCallback((key: string) => {
    const entry = entries.current.get(key)
    if (!entry || entry.settled) {
      return
    }
    entry.settled = true
    setSettledTick((tick) => tick + 1)
  }, [])

  const fresh = keys.filter((key) => !entries.current.has(key))
  const kind: EntryKind = hasMounted.current && fresh.length > 0 && fresh.length <= ARRIVAL_BATCH_LIMIT ? 'arrival' : 'initial'

  const live = new Set(keys)
  keys.forEach((key, index) => {
    if (!entries.current.has(key)) {
      entries.current.set(key, { kind, index, settled: false })
    }
  })
  entries.current.forEach((_value, key) => {
    if (!live.has(key)) {
      entries.current.delete(key)
    }
  })

  return { entries: entries.current, settle }
}

/** The animation whose end settles a card: the arrival wash outlasts the arrival slide, the entry has one. */
const SETTLING_ANIMATION: Record<EntryKind, string> = {
  initial: 'kanbanCardIn',
  arrival: 'kanbanCardWash',
}

/** One lane of a board: a header with its count, the cards with their entry motion, and an optional footer. */
export const Swimlane = memo<SwimlaneProps>(
  ({
    title,
    subtitle,
    count,
    children,
    collapsed = false,
    onToggleCollapse,
    onCollapsedChange,
    tone = 'proposal',
    index = 0,
    className,
    footer,
    scrollRef,
    contentRef,
    footerRef,
    labels = swimlaneLabels,
    testIds,
    'data-tour': dataTour,
  }) => {
    const [isCollapsed, setIsCollapsed] = useState(collapsed)
    const hasChildren = Children.count(children) > 0
    const countDelta = useCountDelta(count)

    const items = Children.toArray(children).filter(isValidElement)
    const { entries, settle } = useCardEntries(items.map((item) => String(item.key)))

    const handleToggle = () => {
      const newState = !isCollapsed
      setIsCollapsed(newState)
      onCollapsedChange?.(newState)
      onToggleCollapse?.()
    }

    const countBadge = (
      <span className="kanban-lane__count" data-testid={testIds?.count ?? 'swimlane-count'}>
        <Badge variant="secondary" className="h-5 min-w-5 shrink-0 px-1.5 text-xs">
          <span key={countDelta.key} className="kanban-lane__numeral" data-dir={countDelta.dir ?? undefined}>
            {count}
          </span>
        </Badge>
        {countDelta.dir === 'up' ? <span key={`ring-${countDelta.key}`} aria-hidden="true" className="kanban-lane__count-ring" /> : null}
      </span>
    )

    return (
      <div
        className={cn(
          'kanban-swimlane-shell kanban-lane relative flex h-full flex-col overflow-hidden',
          'rounded-lg border border-border/70 bg-[var(--kanban-swimlane-bg,color-mix(in_oklab,var(--card)_58%,transparent))] shadow-[var(--shell-panel-shadow)]',
          className,
        )}
        data-tone={tone}
        data-tour={dataTour}
        style={{ '--lane-i': String(index) } as CSSProperties}
      >
        <span aria-hidden="true" className="kanban-rail" />

        {/* Header */}
        <div className="kanban-swimlane-header relative z-[1] flex shrink-0 items-center justify-between rounded-t-lg border-b border-border/60 px-4 py-3">
          {countDelta.dir === 'up' ? <span key={`sheen-${countDelta.key}`} aria-hidden="true" className="kanban-lane__sheen" /> : null}
          {subtitle ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <div tabIndex={0} data-testid={testIds?.title ?? 'swimlane-title'} className="relative flex min-w-0 cursor-help items-center gap-2 rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary">
                  <h3 className="min-w-0 truncate font-medium text-sm">{title}</h3>
                  {countBadge}
                  <Info className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                </div>
              </TooltipTrigger>
              <TooltipContent side="bottom" align="start">
                {subtitle}
              </TooltipContent>
            </Tooltip>
          ) : (
            <div className="relative flex min-w-0 items-center gap-2">
              <h3 className="min-w-0 truncate font-medium text-sm">{title}</h3>
              {countBadge}
            </div>
          )}
          {/* Collapse button for the stacked layout */}
          <button
            onClick={handleToggle}
            aria-label={isCollapsed ? labels.expand(title) : labels.collapse(title)}
            className="@2xl/kanban:hidden relative h-6 w-6 flex items-center justify-center rounded hover:bg-muted transition-colors focus:outline-none focus:ring-2 focus:ring-primary flex-shrink-0"
          >
            {isCollapsed ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>
        </div>

        {/* Content */}
        <div ref={scrollRef} className={cn('kanban-lane__scroll relative z-[1] flex-1 min-h-0 overflow-y-auto bg-transparent px-3 py-2 scrollbar-hide [content-visibility:auto]', isCollapsed && 'hidden @2xl/kanban:block')}>
          <div ref={contentRef} className="space-y-2">
            {items.map((item) => {
              const key = String(item.key)
              const entry = entries.get(key)

              return (
                <div
                  key={key}
                  className="kanban-lane__card"
                  data-entry={entry && !entry.settled ? entry.kind : undefined}
                  style={{ '--card-i': String(entry?.index ?? 0) } as CSSProperties}
                  onAnimationEnd={(event) => {
                    // Only the card's own animations settle it; a child's animation bubbles up to here.
                    if (event.target === event.currentTarget && entry && event.animationName === SETTLING_ANIMATION[entry.kind]) {
                      settle(key)
                    }
                  }}
                >
                  {item}
                </div>
              )
            })}
          </div>
        </div>

        {/* Footer: outside the scroll region */}
        {footer ? (
          <div ref={footerRef} className="relative z-[1] shrink-0">
            {footer}
          </div>
        ) : null}

        {/* Empty state */}
        {count === 0 && !isCollapsed && !hasChildren && (
          <div className="relative z-[1] px-3 3xl:py-8 text-center py-4">
            <p className="text-sm text-muted-foreground">{labels.empty}</p>
          </div>
        )}
      </div>
    )
  },
)

Swimlane.displayName = 'Swimlane'
