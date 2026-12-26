import { memo, useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode, type RefObject } from 'react'
import { MoreHorizontal, Pause } from 'lucide-react'
import { Badge } from './badge.js'
import { Checkbox } from './checkbox.js'
import { RunningBorderHighlight } from './running-border-highlight.js'
import { cn } from './utils.js'

/** The card width, in rem, below which the status becomes a text-free chip in the head row (the card's own container width). */
const NARROW_CARD_REM = 17

/**
 * True while the card's content box is narrower than 17rem. It measures the same box the card's `@container/session-card`
 * queries, so the chip and the project-name hide step at one width. Unmeasured (first render, no layout) reads as wide.
 */
function useNarrowCard(ref: RefObject<HTMLElement | null>): boolean {
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    const element = ref.current
    if (!element || typeof ResizeObserver === 'undefined') return undefined
    const observer = new ResizeObserver((entries) => {
      const width = entries[entries.length - 1]?.contentRect.width ?? 0
      if (width === 0) return
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16
      setNarrow(width < NARROW_CARD_REM * rem)
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return narrow
}

/** What a key does on a focused row: open it, open its actions, or nothing. */
export type SessionRowKeyAction = 'activate' | 'menu' | null

/** Enter and Space open a row as a button does; the Context Menu key and Shift+F10 open its actions. */
export function sessionRowKeyAction(key: string, shiftKey = false): SessionRowKeyAction {
  if (key === 'Enter' || key === ' ') return 'activate'
  if (key === 'ContextMenu' || (key === 'F10' && shiftKey)) return 'menu'
  return null
}

export interface SessionListItemSelection {
  /** Accessible name of the checkbox. */
  label: string
  checked: boolean
  onToggle?: () => void
}

export interface SessionListItemProps {
  sessionId: string
  /** The accessible name of the row. */
  ariaLabel: string
  variant?: 'list' | 'grid'
  isSelected?: boolean
  isMultiSelected?: boolean
  /** The session is running: a light runs around the row (`running-border-highlight.css`). */
  isRunning?: boolean
  /** The row just finished something. */
  isHighlighted?: boolean
  isArchived?: boolean
  /** Present while the list is in selection mode. */
  selectionMode?: boolean
  /** Present for a row that can be picked in selection mode: a checkbox shows and activating the row toggles it. */
  selection?: SessionListItemSelection
  onClick: () => void
  onDoubleClick?: () => void
  onContextMenu: (event: MouseEvent) => void
  /** Head row, in order. The badge of the session code, then the status chip when narrow. */
  code?: ReactNode
  /** The glyph of the session type, the project avatar and any marker. */
  marks?: ReactNode
  /** The agent's avatar. */
  avatar?: ReactNode
  /** Hidden below 17rem and truncated above it. */
  projectName?: string
  /** The recency of the session: a short text and the full phrase as its title. */
  time?: { text: ReactNode; title?: string }
  /** The 24 to 28px icon before the title. */
  icon?: ReactNode
  title: ReactNode
  /** Label of the touch button that opens the same actions as a right click. */
  actionsLabel?: string
  /** The status badge; in a narrow card it moves to the head row as a chip. */
  status?: ReactNode
  /** Further facts of the foot row, such as a progress ring and a scheduled marker. */
  footer?: ReactNode
  quota?: 'suspended' | 'notInEffect'
  suspendedLabel?: ReactNode
  notInEffectLabel?: ReactNode
  /** The guided-tour anchor of the row. */
  'data-tour'?: string
}

/**
 * One session in a list: a head row that never wraps, a two-line title and a foot row that only takes space when it has
 * something to show. Every part arrives finished from the app.
 */
export const SessionListItem = memo(function SessionListItem({
  sessionId,
  ariaLabel,
  variant = 'list',
  isSelected = false,
  isMultiSelected = false,
  isRunning = false,
  isHighlighted = false,
  isArchived = false,
  selectionMode = false,
  selection,
  onClick,
  onDoubleClick,
  onContextMenu,
  code,
  marks,
  avatar,
  projectName,
  time,
  icon,
  title,
  actionsLabel = 'Session actions',
  status,
  footer,
  quota,
  suspendedLabel = 'Suspended',
  notInEffectLabel = 'Not in effect',
  'data-tour': dataTour,
}: SessionListItemProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const narrowCard = useNarrowCard(cardRef)
  const isListVariant = variant === 'list'
  const selectable = selectionMode && selection !== undefined

  // A click and Enter or Space do the same thing: open the row, or toggle it while the list is in selection mode.
  const activate = () => {
    if (selectable) {
      selection.onToggle?.()
      return
    }

    onClick()
  }

  // Only keys pressed on the row itself: a checkbox or the actions button inside it keeps its own keys.
  const handleRowKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return
    const action = sessionRowKeyAction(event.key, event.shiftKey)
    if (action === 'activate') {
      event.preventDefault()
      activate()
    } else if (action === 'menu') {
      // The keyboard has no pointer position: the row dispatches its own contextmenu event at its left edge, level with
      // its middle, so the menu opens through the same handler as a right click.
      event.preventDefault()
      const rect = event.currentTarget.getBoundingClientRect()
      event.currentTarget.dispatchEvent(
        new window.MouseEvent('contextmenu', {
          bubbles: true,
          cancelable: true,
          clientX: rect.left + 24,
          clientY: rect.top + rect.height / 2,
        }),
      )
    }
  }

  const timeNode = time ? (
    <span className="ml-auto shrink-0 select-text whitespace-nowrap tabular-nums" title={time.title}>
      {time.text}
    </span>
  ) : null

  return (
    <RunningBorderHighlight isActive={isRunning} className="">
      <div>
        <div
          ref={cardRef}
          onClick={activate}
          onKeyDown={handleRowKeyDown}
          onDoubleClick={onDoubleClick}
          onContextMenu={onContextMenu}
          aria-label={ariaLabel}
          role="listitem"
          aria-current={isSelected ? 'true' : undefined}
          data-session-card-id={sessionId}
          data-session-list-item=""
          data-tour={dataTour}
          className={cn(
            '@container/session-card relative cursor-pointer transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            isListVariant
              ? ['border-b border-border/55 bg-transparent px-3 py-2 3xl:px-4 3xl:py-3', 'hover:border-primary/30 hover:bg-accent/30', (isSelected || isMultiSelected) && 'border-primary/40']
              : ['rounded-md border bg-card p-2.5 3xl:p-3 hover:border-primary [content-visibility:auto]', (isSelected || isMultiSelected) && 'ring-1 ring-primary/30'],
            isMultiSelected && 'bg-primary/[0.06]',
            selectable && 'flex items-start gap-3',
            isHighlighted &&
              (isListVariant
                ? 'border-purple-500 dark:border-purple-300 bg-purple-500/[0.06]'
                : 'border-purple-500 dark:border-purple-300 bg-purple-500/[0.05] shadow-[0_12px_24px_-24px_var(--fx-purple-32)]'),
            isArchived && 'opacity-50',
          )}
        >
          {selectable && (
            <div className="flex w-5 shrink-0 items-center justify-center self-stretch" data-session-selection-control="">
              <Checkbox
                checked={selection.checked}
                aria-label={selection.label}
                onClick={(event) => {
                  event.stopPropagation()
                }}
                onDoubleClick={(event) => {
                  event.stopPropagation()
                }}
                onCheckedChange={selection.onToggle}
              />
            </div>
          )}
          <div className={cn(selectable && 'min-w-0 flex-1')}>
            {/* Head row, one line at every width: code, marks, avatar, project, time. The project name is the only element that
              gives way (it hides below the card's own 17rem and truncates above it); everything else keeps its size. */}
            <div data-session-card-head="" className="mb-1.5 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground 3xl:mb-2 3xl:gap-2">
              {code}
              {/* In a card narrower than 17rem the status is a text-free chip and sits right after the code, and the time
                moves to the foot row to make room; wider, the status is the badge in the foot row and the time ends the head. */}
              {narrowCard && status != null && (
                <span data-session-status-chip="" className="inline-flex shrink-0">
                  {status}
                </span>
              )}
              {marks}
              <span data-session-hero-avatar="" className="inline-flex shrink-0">
                {avatar}
              </span>
              {projectName ? (
                <span className="hidden min-w-0 flex-1 truncate text-sm @[17rem]/session-card:block" title={projectName}>
                  {projectName}
                </span>
              ) : null}
              {!narrowCard && timeNode}
            </div>

            {/* Middle row: icon + title (always 2 lines) */}
            <div className="mb-1.5 flex min-h-9 items-center gap-2 3xl:mb-2 3xl:min-h-[2.5rem]">
              {icon}
              <h3 className="min-w-0 flex-1 line-clamp-2 text-base font-medium leading-tight [overflow-wrap:anywhere] 3xl:leading-normal">{title}</h3>
              {/* Touch path to the same actions as the right-click menu: visible without hover below lg and on hover-less pointers. */}
              {!selectionMode && (
                <button
                  type="button"
                  data-testid="session-item-actions"
                  aria-label={actionsLabel}
                  title={actionsLabel}
                  onClick={(event) => {
                    event.stopPropagation()
                    onContextMenu(event)
                  }}
                  className="hidden size-11 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted [@media(hover:none)]:flex"
                >
                  <MoreHorizontal className="size-5" aria-hidden="true" />
                </button>
              )}
            </div>

            {/* Foot row: status and the other facts. They wrap among themselves and nothing else moves; the row is gone when
              the session shows none of them. */}
            <div data-session-card-foot="" className="mt-1.5 flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground empty:hidden 3xl:mt-2">
              {!narrowCard && status}
              {narrowCard && timeNode}
              {footer}
              {quota === 'suspended' ? (
                <Badge variant="outline" data-testid="session-quota-badge-suspended" className="h-5 shrink-0 gap-1 border-foreground/50 py-0 text-[0.6875rem] font-medium text-foreground">
                  <Pause className="size-2.5 fill-current" aria-hidden="true" />
                  {suspendedLabel}
                </Badge>
              ) : null}
              {quota === 'notInEffect' ? (
                <Badge variant="outline" data-testid="session-quota-badge-not-in-effect" className="h-5 shrink-0 py-0 text-[0.6875rem] font-normal text-muted-foreground">
                  {notInEffectLabel}
                </Badge>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </RunningBorderHighlight>
  )
})
