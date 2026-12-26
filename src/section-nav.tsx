import { useEffect, useRef, useState, type ComponentProps, type RefObject } from 'react'
import { useReducedMotion } from 'framer-motion'
import { cn } from './utils.js'

export type SectionNavItem = {
  /** DOM id of the section the item jumps to. */
  id: string
  label: string
}

export type SectionNavProps = Omit<ComponentProps<'nav'>, 'aria-label' | 'children'> & {
  items: SectionNavItem[]
  label: string
  /** The scrolling element the sections live in; it is watched for scrolling. */
  scrollRootRef: RefObject<HTMLElement | null>
  /** Test id of one chip. */
  itemTestId?: (item: SectionNavItem) => string
}

// The reading line sits this far below the bar; a section is current once its top has passed the line.
const READING_LINE_GAP = 24

// Input that means the reader took the scroll back from a chip press.
const RELEASE_EVENTS = ['wheel', 'touchstart', 'keydown'] as const

/**
 * A sticky jump bar for a long page: one chip per section, with the section at the reading line marked. It is
 * opaque (no blur), and the marked chip is a fill and a weight, so the position reads without relying on colour.
 * A pressed chip stays marked until the reader scrolls by hand, so a section too close to the end of the page to reach
 * the line still shows the chip that was pressed.
 */
export function SectionNav({ items, label, scrollRootRef, itemTestId, className, ...props }: SectionNavProps) {
  const prefersReducedMotion = useReducedMotion()
  const [activeId, setActiveId] = useState(items[0]?.id ?? '')
  const navRef = useRef<HTMLElement>(null)
  const pinnedIdRef = useRef<string | null>(null)
  const itemIds = items.map((item) => item.id).join('|')

  useEffect(() => {
    const root = scrollRootRef.current
    if (!root) {
      return undefined
    }

    const ids = itemIds.split('|')
    let frame = 0

    const update = () => {
      frame = 0
      if (pinnedIdRef.current) {
        return
      }

      // The line sits under the bar's own bottom edge, which holds whether the bar is pinned or still in the flow.
      const line = (navRef.current?.getBoundingClientRect().bottom ?? root.getBoundingClientRect().top) + READING_LINE_GAP
      let current = ids[0]
      for (const id of ids) {
        const target = root.querySelector(`#${CSS.escape(id)}`)
        if (target && target.getBoundingClientRect().top <= line) {
          current = id
        }
      }

      // The last section may never climb to the line; the end of the page is its position.
      if (root.scrollTop + root.clientHeight >= root.scrollHeight - 2) {
        current = ids[ids.length - 1]
      }

      setActiveId(current)
    }

    const schedule = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(update)
      }
    }

    const release = () => {
      pinnedIdRef.current = null
      schedule()
    }

    root.addEventListener('scroll', schedule, { passive: true })
    for (const type of RELEASE_EVENTS) {
      root.addEventListener(type, release, { passive: true })
    }
    update()

    return () => {
      if (frame) {
        window.cancelAnimationFrame(frame)
      }
      root.removeEventListener('scroll', schedule)
      for (const type of RELEASE_EVENTS) {
        root.removeEventListener(type, release)
      }
    }
  }, [itemIds, scrollRootRef])

  const jumpTo = (id: string) => {
    const target = scrollRootRef.current?.querySelector(`#${CSS.escape(id)}`)
    if (!target) {
      return
    }

    pinnedIdRef.current = id
    setActiveId(id)
    target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' })
  }

  return (
    <nav
      aria-label={label}
      ref={navRef}
      className={cn('sticky top-0 z-20 overflow-x-auto border-b border-border bg-background px-4 py-2', className)}
      {...props}
    >
      <ul className="flex w-max min-w-full items-center gap-1">
        {items.map((item) => {
          const active = item.id === activeId

          return (
            <li key={item.id}>
              <button
                aria-current={active ? 'location' : undefined}
                className={cn(
                  'whitespace-nowrap rounded-full px-3 py-1.5 text-sm transition-colors',
                  active ? 'bg-muted font-semibold text-foreground' : 'font-medium text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                )}
                data-testid={itemTestId?.(item)}
                onClick={() => jumpTo(item.id)}
                type="button"
              >
                {item.label}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
