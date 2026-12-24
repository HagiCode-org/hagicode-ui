import * as React from 'react'
import { MoreHorizontal } from 'lucide-react'
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from './dropdown-menu.js'
import { StandardActionButton } from './standard-action-button.js'
import { cn } from './utils.js'

interface ResponsiveOverflowActionsProps {
  children: React.ReactNode
  /** Accessible label + tooltip for the collapsed "more" trigger. */
  moreButtonLabel: string
  /** Keep at least this many leading actions visible even on the narrowest screens. */
  minVisible?: number
  className?: string
  /** Extra classes for the collapsed "more" trigger, e.g. a larger touch target. */
  moreButtonClassName?: string
  /** `data-testid` of the collapsed "more" trigger. */
  moreButtonTestId?: string
}

/**
 * Renders a row of action buttons. When the available width cannot fit every
 * button (plus a "more" trigger), the trailing actions collapse into a Radix
 * dropdown so the header never crowds on narrow viewports.
 *
 * Each action node is rendered exactly once — inline or inside the overflow
 * menu — never duplicated. Widths are measured in a single pre-paint pass
 * (while every action is briefly inline) and cached, so later resize
 * recomputation never needs a second copy of the nodes.
 */
export function ResponsiveOverflowActions({ children, moreButtonLabel, minVisible = 1, className, moreButtonClassName, moreButtonTestId = 'overflow-actions-trigger' }: ResponsiveOverflowActionsProps) {
  const items = React.Children.toArray(children).filter(Boolean) as React.ReactElement[]

  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const itemRefs = React.useRef<Array<HTMLDivElement | null>>([])
  const moreMeasureRef = React.useRef<HTMLDivElement | null>(null)
  const widthsCache = React.useRef<number[]>([])
  const [moreWidth, setMoreWidth] = React.useState(44)
  const [visibleCount, setVisibleCount] = React.useState(items.length)
  const [measureAll, setMeasureAll] = React.useState(true)

  const renderMoreTrigger = (testid?: string) => (
    <StandardActionButton
      tone="neutral"
      icon={<MoreHorizontal className="h-4 w-4" aria-hidden="true" />}
      aria-label={moreButtonLabel}
      title={moreButtonLabel}
      data-testid={testid}
      className={moreButtonClassName}
    />
  )

  const compute = React.useCallback(
    (containerWidth: number, gap: number) => {
      const widths = widthsCache.current
      if (containerWidth === 0) {
        return items.length
      }
      let used = 0
      let count = 0
      for (let i = 0; i < items.length; i++) {
        const width = widths[i] ?? 0
        const gapBefore = count > 0 ? gap : 0
        // Reserve room for the "more" trigger when further actions remain.
        const reserveMore = i < items.length - 1 ? gap + moreWidth : 0
        if (used + gapBefore + width + reserveMore <= containerWidth) {
          used += gapBefore + width
          count = i + 1
        } else {
          break
        }
      }
      return Math.max(minVisible, Math.min(count, items.length))
    },
    [items.length, minVisible, moreWidth],
  )

  // Measure the "more" trigger once so width math can reserve for it.
  React.useLayoutEffect(() => {
    if (moreMeasureRef.current) {
      setMoreWidth(moreMeasureRef.current.offsetWidth)
    }
  }, [moreButtonLabel, moreButtonClassName])

  // When the set of actions changes, re-measure every action inline once.
  const prevItemsLength = React.useRef(items.length)
  React.useEffect(() => {
    if (items.length !== prevItemsLength.current) {
      prevItemsLength.current = items.length
      setMeasureAll(true)
    }
  }, [items.length])

  React.useLayoutEffect(() => {
    const container = containerRef.current
    if (!container) {
      return
    }

    const style = window.getComputedStyle(container)
    const gap = parseFloat(style.columnGap || style.gap) || 0

    // While every action is briefly inline, capture their widths.
    if (measureAll) {
      widthsCache.current = itemRefs.current.map((el) => el?.offsetWidth ?? 0)
    }

    const nextCount = compute(container.clientWidth, gap)
    setVisibleCount(nextCount)
    if (measureAll) {
      setMeasureAll(false)
    }

    if (typeof ResizeObserver === 'undefined') {
      return
    }
    const observer = new ResizeObserver(() => {
      setVisibleCount(compute(container.clientWidth, gap))
    })
    observer.observe(container)
    return () => observer.disconnect()
  }, [compute, measureAll])

  const overflowItems = items.slice(visibleCount)
  const hasOverflow = overflowItems.length > 0

  return (
    <div ref={containerRef} data-slot="responsive-overflow-actions" className={cn('flex min-w-0 flex-1 items-center justify-end gap-2 overflow-hidden', className)}>
      {measureAll ? (
        // Single pre-paint measurement pass: every action inline, nothing
        // duplicated. Collapsed to the real layout before the browser paints.
        items.map((item, index) => (
          <div
            key={index}
            ref={(el) => {
              itemRefs.current[index] = el
            }}
          >
            {item}
          </div>
        ))
      ) : (
        <>
          {items.slice(0, visibleCount)}
          {hasOverflow ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>{renderMoreTrigger(moreButtonTestId)}</DropdownMenuTrigger>
              {/* Actions keep their inline `min-w-fit` sizing; stretch them so every menu row is the same width. */}
              <DropdownMenuContent align="end" sideOffset={6} className="min-w-56 [&>*]:w-full [&_button]:w-full [&_button]:min-w-0">
                {overflowItems.map((item, index) => (
                  <DropdownMenuItem key={index} asChild>
                    {item}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          ) : null}
        </>
      )}

      {/* Always-available width probe for the "more" trigger (offscreen). */}
      <div ref={moreMeasureRef} aria-hidden inert className="pointer-events-none invisible absolute -left-[9999px] top-0">
        {renderMoreTrigger()}
      </div>
    </div>
  )
}

export default ResponsiveOverflowActions
