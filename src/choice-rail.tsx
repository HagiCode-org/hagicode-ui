import * as React from 'react'
import { flushSync } from 'react-dom'
import { CheckIcon, ChevronDownIcon, Loader2 } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './dropdown-menu.js'
import { Skeleton } from './skeleton.js'
import { cn } from './utils.js'
import { MIN_VISIBLE_SEGMENTS, SEGMENT_CHROME_REM, SEGMENT_LEADING_REM, fitLabelMiddle, fitRailCount, orderRailIds, pickVisibleIds } from './choice-rail-layout.js'

export interface ChoiceRailItem {
  id: string
  label: string
  /** Drawn before the label, in the chip and in the dropdown row (a colour dot, an icon). */
  leading?: React.ReactNode
}

export interface ChoiceRailProps {
  /** The whole list, in the order the dropdown shows it, flat and ungrouped. The dropdown never reorders. */
  items: ChoiceRailItem[]
  value?: string | null
  onChange: (id: string) => void
  /** Called on every pick, including a repeat tap on the picked chip. Record recency here. */
  onPick?: (id: string) => void
  /** Chips lead with the most recently picked item. Off: chips keep the dropdown order. */
  dynamicRecommend?: boolean
  /** The order the chips lead with, best first; ids it leaves out follow in the dropdown's order. Only read while `dynamicRecommend` is on. */
  recentIds?: string[]
  /**
   * Keeps the chips in the order they had when the list (or `orderKey`) last changed, so a pick moves the highlight
   * and never the chips: a wrong tap can be corrected where the chip was. The next time the rail mounts, or the list
   * or `orderKey` changes, the order is taken again.
   */
  freezeOrder?: boolean
  /** Part of the identity of a frozen order: when it changes, the order is taken again. */
  orderKey?: string
  /** Names the chip group for assistive technology. */
  groupLabel: string
  /** Names the dropdown trigger; `hiddenCount` is how many items are not shown as chips. */
  moreLabel: (hiddenCount: number) => string
  emptyLabel: string
  /**
   * Fixed segment width in rem. Without it the chips share the whole width evenly, so a wide container only makes
   * them wider. With it each chip keeps this width (and shrinks only when the room runs out), the group is as wide
   * as its chips, and extra width shows more chips instead.
   */
  segmentRem?: number
  /** Most chips shown, however wide the room is. The dropdown still holds the whole list. */
  maxVisible?: number
  loading?: boolean
  disabled?: boolean
  className?: string
}

/** The group's own 1px border, both sides. */
const FRAME_BORDER = 2
const EASE_OUT = 'cubic-bezier(0.22, 1, 0.36, 1)'
const GLIDE_MS = 320

const prefersReducedMotion = (): boolean => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Least width one segment gets, in rem. The group is as wide as the room it is given, so this alone sets how many show. */
const SEGMENT_MIN_REM = 7.5

const segmentBase =
  'inline-flex min-w-0 flex-1 basis-0 items-center justify-center gap-2 border-l border-border/70 px-2.5 text-sm whitespace-nowrap outline-none select-none first:border-l-0 ' +
  'h-8 ' +
  'focus-visible:relative focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/60 disabled:pointer-events-none disabled:opacity-50'

function ChipBody({ item, fitRem }: { item: ChoiceRailItem; fitRem?: number }) {
  // With a fixed segment width a long label is cut in the middle, so siblings that share a prefix still differ.
  const text = fitRem === undefined ? item.label : fitLabelMiddle(item.label, fitRem)
  return (
    <>
      {item.leading}
      <span className="min-w-0 truncate" title={item.label}>
        {text}
      </span>
    </>
  )
}

function MenuRow({ item, selected, onPick }: { item: ChoiceRailItem; selected: boolean; onPick: (id: string) => void }) {
  return (
    <DropdownMenuItem onSelect={() => onPick(item.id)} className="flex items-center gap-2">
      {item.leading}
      <span className="flex-1 truncate" title={item.label}>
        {item.label}
      </span>
      {selected ? <CheckIcon className="size-3.5 text-muted-foreground" aria-hidden="true" /> : null}
    </DropdownMenuItem>
  )
}

/**
 * A choice control in two parts: a row of chips that shows as many options as the width allows,
 * and a dropdown that always holds the whole list in its fixed order.
 *
 * With `dynamicRecommend` the chips lead with what was picked last, so a repeat choice is one tap
 * away. Re-ordering glides (the chips slide to their new place, the highlight follows) and falls
 * back to an instant swap under `prefers-reduced-motion`.
 */
export function ChoiceRail({
  items,
  value,
  onChange,
  onPick,
  dynamicRecommend = false,
  recentIds,
  freezeOrder = false,
  orderKey,
  groupLabel,
  moreLabel,
  emptyLabel,
  segmentRem,
  maxVisible,
  loading = false,
  disabled = false,
  className,
}: ChoiceRailProps) {
  const fixedSegments = segmentRem !== undefined
  const segmentRemValue = segmentRem ?? SEGMENT_MIN_REM
  const frameRef = React.useRef<HTMLDivElement | null>(null)
  const triggerRef = React.useRef<HTMLButtonElement | null>(null)
  const railRef = React.useRef<HTMLDivElement | null>(null)
  const highlightRef = React.useRef<HTMLDivElement | null>(null)
  const chipRefs = React.useRef(new Map<string, HTMLButtonElement>())
  const previousLefts = React.useRef(new Map<string, number>())
  const previousClip = React.useRef<string | null>(null)
  const animateNext = React.useRef(false)

  // Null until the room has been measured.
  const [railWidth, setRailWidth] = React.useState<number | null>(null)
  const [segmentMinPx, setSegmentMinPx] = React.useState(segmentRemValue * 16)
  const [menuOpen, setMenuOpen] = React.useState(false)

  const itemById = React.useMemo(() => {
    const map = new Map<string, ChoiceRailItem>()
    for (const item of items) {
      map.set(item.id, item)
    }
    return map
  }, [items])

  const primaryIds = React.useMemo(() => items.map((item) => item.id), [items])

  const liveOrder = React.useMemo(() => orderRailIds({ primaryIds, recentIds, dynamicRecommend }), [primaryIds, recentIds, dynamicRecommend])
  const frozenKey = `${primaryIds.join('\u0001')}\u0002${orderKey ?? ''}`
  const [frozenOrder, setFrozenOrder] = React.useState<{ key: string; ids: string[] }>({ key: frozenKey, ids: liveOrder })
  if (freezeOrder && frozenOrder.key !== frozenKey) {
    // The list or the key changed: take the order again (state set during render, applied before paint).
    setFrozenOrder({ key: frozenKey, ids: liveOrder })
  }
  const orderedIds = freezeOrder && frozenOrder.key === frozenKey ? frozenOrder.ids : liveOrder

  const fitCount = fitRailCount(orderedIds.length, railWidth ?? 0, segmentMinPx)
  const count = maxVisible === undefined ? fitCount : Math.min(fitCount, Math.max(MIN_VISIBLE_SEGMENTS, maxVisible))
  const selectableIds = React.useMemo(() => new Set(itemById.keys()), [itemById])
  const visibleIds = pickVisibleIds(orderedIds, count, value, selectableIds)
  const totalCount = itemById.size
  const hiddenCount = Math.max(0, totalCount - visibleIds.length)

  // Room for the chips: the width the group may take, less the group's frame and the dropdown segment.
  React.useLayoutEffect(() => {
    const frame = frameRef.current
    if (!frame) {
      return undefined
    }
    const read = () => {
      const trigger = triggerRef.current?.offsetWidth ?? 0
      setRailWidth(Math.max(0, frame.clientWidth - FRAME_BORDER - trigger))
      const rootSize = parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16
      setSegmentMinPx(segmentRemValue * rootSize)
    }
    if (typeof ResizeObserver === 'undefined') {
      read()
      return undefined
    }
    // The observer makes the first measurement too. It reports after the browser has laid the page out and before it
    // paints, so reading there costs nothing, while reading here, during a mount, restyles the page at once: a dialog
    // that mounts the rail on a large page pays for that in full. The first report is applied before the paint, so the
    // chips never show in the wrong number.
    let first = true
    const observer = new ResizeObserver(() => {
      if (first) {
        first = false
        flushSync(read)
      } else {
        read()
      }
    })
    observer.observe(frame)
    return () => observer.disconnect()
  }, [segmentRemValue])

  // Slide the chips to their new places and let the highlight follow the picked chip.
  const visibleKey = visibleIds.join('\u0001')
  React.useLayoutEffect(() => {
    const rail = railRef.current
    const highlight = highlightRef.current
    // The chip places are read only once the room is known, so a mount does not restyle the page here either.
    if (!rail || railWidth === null) {
      return
    }

    const shownIds = visibleKey ? visibleKey.split('\u0001') : []
    const animate = animateNext.current && !prefersReducedMotion()
    animateNext.current = false

    const lefts = new Map<string, number>()
    chipRefs.current.forEach((node, id) => {
      if (shownIds.includes(id)) {
        lefts.set(id, node.offsetLeft)
      }
    })

    if (animate) {
      lefts.forEach((left, id) => {
        const node = chipRefs.current.get(id)
        const before = previousLefts.current.get(id)
        if (!node || typeof node.animate !== 'function') {
          return
        }
        if (before === undefined) {
          node.animate(
            [
              { opacity: 0, transform: 'scale(0.92)' },
              { opacity: 1, transform: 'scale(1)' },
            ],
            { duration: 200, easing: EASE_OUT },
          )
        } else if (before !== left) {
          const glide = node.animate([{ transform: `translateX(${before - left}px)` }, { transform: 'translateX(0)' }], { duration: GLIDE_MS, easing: EASE_OUT })
          if (id === value) {
            // The picked chip crosses its neighbours, so for the trip it carries the highlight's own fill and rides on top.
            node.style.zIndex = '2'
            node.style.backgroundColor = 'color-mix(in oklab, var(--primary) 15%, var(--background))'
            const settle = () => {
              node.style.zIndex = ''
              node.style.backgroundColor = ''
            }
            glide.addEventListener('finish', settle)
            glide.addEventListener('cancel', settle)
          }
        }
      })
    }
    previousLefts.current = lefts

    if (highlight) {
      const selectedNode = value ? chipRefs.current.get(value) : undefined
      if (selectedNode && value && shownIds.includes(value)) {
        const left = selectedNode.offsetLeft
        const right = Math.max(0, rail.clientWidth - left - selectedNode.offsetWidth)
        const clip = `inset(0px ${right}px 0px ${left}px)`
        highlight.style.opacity = '1'
        if (animate && previousClip.current && previousClip.current !== clip && typeof highlight.animate === 'function') {
          highlight.animate([{ clipPath: previousClip.current }, { clipPath: clip }], { duration: GLIDE_MS, easing: EASE_OUT })
        }
        highlight.style.clipPath = clip
        previousClip.current = clip
      } else {
        highlight.style.opacity = '0'
        previousClip.current = null
      }
    }
  }, [visibleKey, value, railWidth])

  const handlePick = React.useCallback(
    (id: string) => {
      animateNext.current = true
      onPick?.(id)
      if (id !== value) {
        onChange(id)
      }
    },
    [onChange, onPick, value],
  )

  const empty = !loading && totalCount === 0

  return (
    <div ref={frameRef} className={cn('min-w-0 w-full', className)} data-testid="choice-rail">
      {/* One fused button group: chips and the dropdown segment share a single border, split by hairlines. */}
      <div data-slot="choice-rail-group" className={cn('relative flex overflow-hidden rounded-lg border border-border bg-background', fixedSegments ? 'w-fit max-w-full' : 'w-full')}>
        <div ref={railRef} className={cn('relative flex min-w-0', !fixedSegments && 'flex-1')} role="group" aria-label={groupLabel}>
          <div ref={highlightRef} aria-hidden="true" data-testid="choice-rail-highlight" className="pointer-events-none absolute inset-0 bg-primary/15 opacity-0" />

          <div className={cn('relative flex min-w-0', !fixedSegments && 'flex-1')}>
            {loading ? (
              <Skeleton className="h-8 w-full rounded-none" />
            ) : empty ? (
              <span className="flex h-8 flex-1 items-center px-3 text-sm text-muted-foreground">{emptyLabel}</span>
            ) : (
              visibleIds.map((id) => {
                const item = itemById.get(id)
                if (!item) {
                  return null
                }
                const selected = value === id
                return (
                  <button
                    key={id}
                    ref={(node) => {
                      if (node) {
                        chipRefs.current.set(id, node)
                      } else {
                        chipRefs.current.delete(id)
                      }
                    }}
                    type="button"
                    title={item.label}
                    aria-pressed={selected}
                    disabled={disabled}
                    data-selected={selected ? 'true' : undefined}
                    onClick={() => handlePick(id)}
                    style={fixedSegments ? { flex: '0 1 auto', width: `${segmentRemValue}rem` } : undefined}
                    className={cn(
                      segmentBase,
                      'bg-transparent transition-colors duration-150',
                      selected ? 'font-semibold text-foreground' : 'text-foreground hover:bg-muted/60',
                    )}
                  >
                    <ChipBody item={item} fitRem={fixedSegments ? segmentRemValue - SEGMENT_CHROME_REM - (item.leading ? SEGMENT_LEADING_REM : 0) : undefined} />
                  </button>
                )
              })
            )}
          </div>
        </div>

        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
          <DropdownMenuTrigger asChild>
            <button
              ref={triggerRef}
              type="button"
              role="combobox"
              aria-expanded={menuOpen}
              aria-label={moreLabel(hiddenCount)}
              title={moreLabel(hiddenCount)}
              disabled={disabled}
              data-testid="choice-rail-more"
              className={cn(
                'inline-flex h-8 w-14 shrink-0 items-center justify-center gap-1 border-l border-border bg-muted/40 text-sm text-muted-foreground outline-none hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground focus-visible:relative focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/60 disabled:pointer-events-none disabled:opacity-50',
              )}
            >
              {loading && menuOpen ? <Loader2 className="size-3 animate-spin" aria-hidden="true" /> : null}
              {hiddenCount > 0 ? <span className="text-xs tabular-nums">+{hiddenCount}</span> : null}
              <ChevronDownIcon className="size-4 opacity-60" aria-hidden="true" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[min(300px,calc(100vw-1rem))]">
            {loading && menuOpen ? (
              <div className="space-y-2 p-2">
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
                <Skeleton className="h-9 w-full" />
              </div>
            ) : items.length === 0 ? (
              <div className="px-2 py-1.5 text-sm text-muted-foreground">{emptyLabel}</div>
            ) : (
              items.map((item) => <MenuRow key={item.id} item={item} selected={value === item.id} onPick={handlePick} />)
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
