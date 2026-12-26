import { RefreshCw, Workflow } from 'lucide-react'
import { useReducedMotion } from 'framer-motion'
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode } from 'react'
import { Button } from './button.js'
import { HeaderActionButton } from './header-action-button.js'
import { Popover, PopoverAnchor, PopoverContent } from './popover.js'
import { SagaProgressMeter, sagaProgressLabels, type SagaProgressLabels } from './saga-progress-meter.js'
import { cn } from './utils.js'

const HOVER_OPEN_DELAY_MS = 150
// A short grace period lets the pointer cross the gap from the button to the popover.
const HOVER_CLOSE_DELAY_MS = 200

/** Touch input opens and closes the popover on tap; mouse input opens it on hover and keeps it open on click. */
type PointerKind = 'mouse' | 'touch' | 'pen' | 'keyboard'

export type HeaderSagaFilter = 'all' | 'running' | 'paused' | 'unfinished'

export interface HeaderSagaEntry {
  key: string
  /** `running`, `paused` and `unfinished` can be filtered by; anything else shows under All only. */
  group: string
  /** Items of a Saga with a snapshot, summed in the overall bar. */
  counts?: { done: number; total: number; blocked: number }
}

export interface HeaderSagaGroup<Entry extends HeaderSagaEntry = HeaderSagaEntry> {
  projectId: string
  projectName: string
  entries: Entry[]
}

export interface HeaderSagaStatusLabels {
  button: (count: number) => string
  buttonOpen: (count: number) => string
  title: string
  refresh: string
  refreshFailedNote: string
  readErrorNote: string
  filterLabel: string
  filter: (filter: HeaderSagaFilter) => string
  note: string
  progress: SagaProgressLabels
}

const FILTER_DEFAULT: Record<HeaderSagaFilter, string> = {
  all: 'All',
  running: 'Running',
  paused: 'Paused',
  unfinished: 'Other',
}

export const headerSagaStatusLabels: HeaderSagaStatusLabels = {
  button: (count) => `Unfinished Sagas: ${count}`,
  buttonOpen: (count) => `Unfinished Sagas: ${count}, list open`,
  title: 'Unfinished Sagas',
  refresh: 'Refresh Saga list',
  refreshFailedNote: 'The last refresh failed. Entries may be out of date.',
  readErrorNote: 'Some Sagas or projects could not be read. They are not counted here.',
  filterLabel: 'Filter Sagas by state',
  filter: (filter) => FILTER_DEFAULT[filter],
  note: 'Entries show the last recorded state.',
  progress: sagaProgressLabels,
}

export interface HeaderSagaStatusProps<Entry extends HeaderSagaEntry = HeaderSagaEntry> {
  /** Nothing is rendered for 0. */
  count: number
  /** The badge text, such as `99+`. */
  badgeText: string
  groups: HeaderSagaGroup<Entry>[]
  /** One row (an `li`) of a group. `close` closes the popover. A `data-saga-choose` control in it joins the arrow keys. */
  renderEntry: (entry: Entry, group: HeaderSagaGroup<Entry>, close: () => void) => ReactNode
  readErrorNote?: boolean
  refreshFailed?: boolean
  refreshing?: boolean
  /** Also called each time the popover opens. Keep it stable. */
  onRefresh: () => void
  labels?: HeaderSagaStatusLabels
}

/**
 * A header's Saga button and its popover: the unfinished Sagas by project, with an overall bar and state filters. It opens
 * on hover, keyboard focus, click or ArrowDown. Needs `header-saga-status.css` and `saga-progress.css`; the button takes
 * its colours from `header-action-button`.
 */
export function HeaderSagaStatus<Entry extends HeaderSagaEntry>(props: HeaderSagaStatusProps<Entry>) {
  if (props.count === 0) {
    return null
  }
  return <HeaderSagaStatusButton {...props} />
}

function HeaderSagaStatusButton<Entry extends HeaderSagaEntry>({ count, badgeText, groups, renderEntry, readErrorNote = false, refreshFailed = false, refreshing = false, onRefresh, labels = headerSagaStatusLabels }: HeaderSagaStatusProps<Entry>) {
  const reducedMotion = useReducedMotion() === true
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const openTimerRef = useRef<number | undefined>(undefined)
  const closeTimerRef = useRef<number | undefined>(undefined)
  const pointerRef = useRef<PointerKind>('keyboard')

  // The count rises: the badge plays its one-shot arrival cue. A remount restarts it.
  const [arrivals, setArrivals] = useState(0)
  const previousCountRef = useRef(0)
  useEffect(() => {
    if (count > previousCountRef.current) {
      setArrivals((current) => current + 1)
    }
    previousCountRef.current = count
  }, [count])

  const clearTimers = useCallback(() => {
    window.clearTimeout(openTimerRef.current)
    window.clearTimeout(closeTimerRef.current)
  }, [])

  useEffect(() => clearTimers, [clearTimers])

  // A read on open, so the popover never relies on an older result than the moment it is shown.
  useEffect(() => {
    if (open) {
      onRefresh()
    }
  }, [open, onRefresh])

  const scheduleOpen = useCallback(() => {
    window.clearTimeout(closeTimerRef.current)
    openTimerRef.current = window.setTimeout(() => setOpen(true), HOVER_OPEN_DELAY_MS)
  }, [])

  const scheduleClose = useCallback(() => {
    window.clearTimeout(openTimerRef.current)
    closeTimerRef.current = window.setTimeout(() => setOpen(false), HOVER_CLOSE_DELAY_MS)
  }, [])

  const handleOpenChange = useCallback(
    (next: boolean) => {
      clearTimers()
      setOpen(next)
    },
    [clearTimers],
  )

  const handleOutsidePress = useCallback(
    (event: Event) => {
      // A press on the button is handled by the button itself, so the popover does not close and reopen on one tap.
      if (triggerRef.current?.contains(event.target as Node)) {
        event.preventDefault()
        return
      }
      handleOpenChange(false)
    },
    [handleOpenChange],
  )

  const handleEscape = useCallback(() => {
    handleOpenChange(false)
    triggerRef.current?.focus()
  }, [handleOpenChange])

  // Focus leaving both the button and the popover closes it; focus moving between them keeps it open.
  const handleFocusLeave = useCallback(
    (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null
      if (next && (triggerRef.current?.contains(next) || contentRef.current?.contains(next))) {
        return
      }
      handleOpenChange(false)
    },
    [handleOpenChange],
  )

  // Keyboard focus opens the list; a focus that follows a mouse or touch press does not.
  const handleTriggerFocus = useCallback(() => {
    if (pointerRef.current === 'keyboard') {
      clearTimers()
      setOpen(true)
    }
  }, [clearTimers])

  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      pointerRef.current = event.pointerType === 'mouse' ? 'mouse' : 'touch'
    }
    const onKeyDown = () => {
      pointerRef.current = 'keyboard'
    }
    document.addEventListener('pointerdown', onPointerDown, true)
    document.addEventListener('keydown', onKeyDown, true)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      document.removeEventListener('keydown', onKeyDown, true)
    }
  }, [])

  const close = useCallback(() => handleOpenChange(false), [handleOpenChange])

  // ArrowDown on the button moves into the list: it opens the popover if needed, then focuses the first row.
  const handleTriggerKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key !== 'ArrowDown') {
        return
      }
      event.preventDefault()
      clearTimers()
      setOpen(true)
      window.requestAnimationFrame(() => {
        contentRef.current?.querySelector<HTMLElement>('[data-saga-choose]')?.focus()
      })
    },
    [clearTimers],
  )

  const label = open ? labels.buttonOpen(count) : labels.button(count)

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverAnchor asChild>
        <span
          className="relative inline-flex shrink-0"
          onPointerEnter={(event) => {
            pointerRef.current = event.pointerType === 'mouse' ? 'mouse' : 'touch'
            if (event.pointerType === 'mouse') {
              scheduleOpen()
            }
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === 'mouse') {
              scheduleClose()
            }
          }}
        >
          <HeaderActionButton
            ref={triggerRef}
            actionId="saga-status"
            accent="work"
            layout="icon"
            className=""
            aria-label={label}
            aria-haspopup="dialog"
            aria-expanded={open}
            title={label}
            onFocus={handleTriggerFocus}
            onBlur={handleFocusLeave}
            onKeyDown={handleTriggerKeyDown}
            onClick={() => {
              clearTimers()
              // Tap toggles on touch; a mouse click keeps a hover-opened popover open.
              setOpen((current) => (pointerRef.current === 'mouse' ? true : !current))
            }}
          >
            <Workflow className="h-4 w-4" aria-hidden="true" />
          </HeaderActionButton>
          <span
            key={arrivals}
            aria-hidden="true"
            data-testid="header-saga-status-badge"
            className={cn(
              'pointer-events-none absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[0.6875rem] font-medium leading-4 text-primary-foreground',
              arrivals > 0 && !reducedMotion && 'header-saga-status-arrival',
            )}
          >
            {badgeText}
          </span>
        </span>
      </PopoverAnchor>
      <PopoverContent
        ref={contentRef}
        align="end"
        sideOffset={8}
        onEscapeKeyDown={handleEscape}
        onPointerDownOutside={handleOutsidePress}
        onFocusOutside={(event) => event.preventDefault()}
        onInteractOutside={(event) => {
          if (triggerRef.current?.contains(event.target as Node)) {
            event.preventDefault()
          }
        }}
        onPointerEnter={() => {
          window.clearTimeout(closeTimerRef.current)
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') {
            scheduleClose()
          }
        }}
        onBlur={handleFocusLeave}
        onOpenAutoFocus={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => event.preventDefault()}
        className="w-[min(26rem,calc(100vw-2rem))] p-0 motion-reduce:animate-none!"
      >
        <SagaStatusPanel groups={groups} renderEntry={renderEntry} close={close} readErrorNote={readErrorNote} refreshFailed={refreshFailed} refreshing={refreshing} onRefresh={onRefresh} labels={labels} />
      </PopoverContent>
    </Popover>
  )
}

interface SagaStatusPanelProps<Entry extends HeaderSagaEntry> {
  groups: HeaderSagaGroup<Entry>[]
  renderEntry: HeaderSagaStatusProps<Entry>['renderEntry']
  close: () => void
  readErrorNote: boolean
  refreshFailed: boolean
  refreshing: boolean
  onRefresh: () => void
  labels: HeaderSagaStatusLabels
}

/**
 * The title, the overall progress, the filter and the notes stay put; only the project groups scroll. The filter keeps the
 * order and only hides rows. ArrowUp, ArrowDown, Home and End move focus between rows.
 */
function SagaStatusPanel<Entry extends HeaderSagaEntry>({ groups, renderEntry, close, readErrorNote, refreshFailed, refreshing, onRefresh, labels }: SagaStatusPanelProps<Entry>) {
  const [filter, setFilter] = useState<HeaderSagaFilter>('all')
  const listRef = useRef<HTMLDivElement | null>(null)

  const summary = useMemo(() => {
    const kinds: Record<Exclude<HeaderSagaFilter, 'all'>, number> = { running: 0, paused: 0, unfinished: 0 }
    let done = 0
    let total = 0
    let blocked = 0
    for (const group of groups) {
      for (const entry of group.entries) {
        const kind = entry.group
        if (kind === 'running' || kind === 'paused' || kind === 'unfinished') {
          kinds[kind] += 1
        }
        if (entry.counts) {
          done += entry.counts.done
          total += entry.counts.total
          blocked += entry.counts.blocked
        }
      }
    }
    return { kinds, done, total, blocked }
  }, [groups])

  const filterKeys = (Object.keys(summary.kinds) as Array<Exclude<HeaderSagaFilter, 'all'>>).filter((key) => summary.kinds[key] > 0)
  const filterCount = filterKeys.reduce((sum, key) => sum + summary.kinds[key], 0)
  // The filter row only exists when there is something to filter; a filter whose kind has emptied falls back to all.
  const showFilters = filterKeys.length > 1
  const activeFilter: HeaderSagaFilter = showFilters && filter !== 'all' && summary.kinds[filter] > 0 ? filter : 'all'

  const visibleGroups = useMemo(
    () =>
      groups
        .map((group) => ({
          ...group,
          entries: activeFilter === 'all' ? group.entries : group.entries.filter((entry) => entry.group === activeFilter),
        }))
        .filter((group) => group.entries.length > 0),
    [groups, activeFilter],
  )

  const handleListKeyDown = useCallback((event: KeyboardEvent) => {
    if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) {
      return
    }
    const rows = Array.from(listRef.current?.querySelectorAll<HTMLElement>('[data-saga-choose]') ?? [])
    if (rows.length === 0) {
      return
    }
    event.preventDefault()
    const index = rows.indexOf(document.activeElement as HTMLElement)
    let next = index
    if (event.key === 'ArrowDown') next = Math.min(rows.length - 1, index + 1)
    if (event.key === 'ArrowUp') next = Math.max(0, index - 1)
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = rows.length - 1
    const target = rows[next]
    target?.focus()
    target?.scrollIntoView?.({ block: 'nearest' })
  }, [])

  return (
    <div className="flex max-h-[min(70vh,28rem)] min-h-0 flex-col" data-testid="header-saga-status-panel">
      <div className="shrink-0 px-4 pt-3 pb-2">
        <div className="flex items-center justify-between gap-2">
          <p className="min-w-0 truncate text-sm font-semibold leading-5 text-foreground">{labels.title}</p>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="-mr-2 size-7 shrink-0"
            onClick={onRefresh}
            disabled={refreshing}
            aria-label={labels.refresh}
            title={labels.refresh}
          >
            <RefreshCw className={cn('size-3.5', refreshing && 'animate-spin')} aria-hidden="true" />
          </Button>
        </div>
        {summary.total > 0 ? <SagaProgressMeter done={summary.done} total={summary.total} blocked={summary.blocked} density="compact" className="mt-1.5" labels={labels.progress} /> : null}
        {refreshFailed ? (
          <p role="status" className="mt-1 text-[0.6875rem] leading-4 text-muted-foreground">
            {labels.refreshFailedNote}
          </p>
        ) : null}
        {readErrorNote ? (
          <p role="status" className="mt-1 text-[0.6875rem] leading-4 text-muted-foreground">
            {labels.readErrorNote}
          </p>
        ) : null}
        {showFilters ? (
          <div role="group" aria-label={labels.filterLabel} className="mt-2 flex flex-wrap gap-1">
            {(['all', ...filterKeys] as HeaderSagaFilter[]).map((key) => {
              const pressed = activeFilter === key
              const count = key === 'all' ? filterCount : summary.kinds[key]
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={pressed}
                  data-saga-filter={key}
                  onClick={() => setFilter(key)}
                  className={cn(
                    'inline-flex h-6 items-center gap-1 rounded-full border px-2 text-[0.6875rem] font-medium leading-4 transition-colors',
                    'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
                    pressed ? 'border-primary/50 bg-muted text-foreground' : 'border-border text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  {labels.filter(key)}
                  <span className="tabular-nums">{count}</span>
                </button>
              )
            })}
          </div>
        ) : null}
      </div>
      {/* The row buttons carry the keyboard model; the container only routes the arrow keys between them. */}
      <div ref={listRef} onKeyDown={handleListKeyDown} className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {visibleGroups.map((group) => (
          <section key={group.projectId} className="border-t border-border/50 pt-2 first:border-t-0 first:pt-0">
            <h3 className="truncate px-2 pb-1 text-xs font-semibold leading-4 text-muted-foreground">{group.projectName}</h3>
            <ul className="flex flex-col">
              {group.entries.map((entry) => (
                <Fragment key={entry.key}>{renderEntry(entry, group, close)}</Fragment>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="shrink-0 border-t border-border/50 px-4 py-2 text-[0.6875rem] leading-4 text-muted-foreground">
        {labels.note}
      </p>
    </div>
  )
}
