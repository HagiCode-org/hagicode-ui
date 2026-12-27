import { useCallback, useLayoutEffect, useRef, type FocusEvent, type KeyboardEvent, type RefObject } from 'react'

/**
 * Roving focus for a toolbar or a list: one item holds the Tab stop, and the arrow keys (Home and End too) move between
 * the items.
 */

export interface RovingKeyOptions {
  /** `horizontal` moves with Left and Right, `vertical` with Up and Down. */
  orientation?: 'horizontal' | 'vertical'
  /** Wraps at both ends, as a toolbar does. A list stops at its ends. */
  loop?: boolean
}

export interface RovingMoveOptions extends RovingKeyOptions {
  /** Passes over items that carry `disabled`. */
  skipDisabled?: boolean
}

/** The index a key moves to, or null when the key does not move focus. `index` is -1 when no item has focus yet. */
export function nextRovingIndex(index: number, count: number, key: string, { orientation = 'vertical', loop = false }: RovingKeyOptions = {}): number | null {
  if (count <= 0) return null
  const [forward, back] = orientation === 'horizontal' ? ['ArrowRight', 'ArrowLeft'] : ['ArrowDown', 'ArrowUp']
  switch (key) {
    case forward:
      return index < 0 ? 0 : loop ? (index + 1) % count : Math.min(index + 1, count - 1)
    case back:
      return index < 0 ? count - 1 : loop ? (index - 1 + count) % count : Math.max(index - 1, 0)
    case 'Home':
      return 0
    case 'End':
      return count - 1
    default:
      return null
  }
}

/** Enter and Space activate a focused item the way a native button does. */
export function isActivationKey(key: string): boolean {
  return key === 'Enter' || key === ' '
}

/** Gives the Tab stop to one item, named by itself or by its index, and takes it from the others. */
export function applyRovingTabStops(items: readonly HTMLElement[], active: number | HTMLElement | null): void {
  items.forEach((item, index) => {
    item.tabIndex = (typeof active === 'number' ? index === active : item === active) ? 0 : -1
  })
}

/** Focuses the item a key leads to from `from`. Returns its index, or null when nothing moved. */
export function moveRovingFocus(items: readonly HTMLElement[], from: number, key: string, options: RovingMoveOptions = {}): number | null {
  let candidate = from
  for (let step = 0; step < items.length; step += 1) {
    const next = nextRovingIndex(candidate, items.length, key, options)
    if (next === null) return null
    candidate = next
    if (!options.skipDisabled || !items[candidate].hasAttribute('disabled')) {
      items[candidate].focus()
      return candidate
    }
  }
  return null
}

export interface RovingContainerOptions extends RovingMoveOptions {
  /** Which descendants of the container are items. */
  selector: string
}

const queryItems = (container: HTMLElement, selector: string) => Array.from(container.querySelectorAll<HTMLElement>(selector))

/**
 * Moves focus between the items of `container` for a key pressed on `target`, which is an item or something inside one.
 * Returns true when it handled the key, so the caller can stop the default scroll. It leaves the Tab stops alone.
 */
export function moveFocusWithin(container: HTMLElement, target: EventTarget | null, key: string, { selector, ...options }: RovingContainerOptions): boolean {
  const items = queryItems(container, selector)
  const index = items.findIndex((item) => item === target || (target instanceof Node && item.contains(target)))
  return moveRovingFocus(items, index, key, options) !== null
}

export interface UseRovingFocusOptions extends RovingContainerOptions {
  /**
   * What keeps the Tab stop when the items change: the same `position` in the row, or the same `element` wherever it
   * went.
   */
  track?: 'position' | 'element'
  /** With `element` tracking, the item that takes the Tab stop when none has it. The first by default. */
  initialItem?: (items: HTMLElement[]) => HTMLElement | undefined
}

/**
 * Attaches roving focus to a container; spread the result on it. The Tab stop stays on the item the user last focused,
 * and items that appear later join on the next render, so none is a second Tab stop. A key pressed outside the items
 * keeps its own meaning.
 */
export function useRovingFocus(containerRef: RefObject<HTMLElement | null>, options: UseRovingFocusOptions) {
  const optionsRef = useRef(options)
  optionsRef.current = options
  const activeRef = useRef<{ index: number; element: HTMLElement | null }>({ index: 0, element: null })

  const items = () => (containerRef.current ? queryItems(containerRef.current, optionsRef.current.selector) : [])
  const activate = (all: HTMLElement[], index: number) => {
    activeRef.current = { index, element: all[index] }
    applyRovingTabStops(all, index)
  }

  // Runs after every render: the items change with what the container shows.
  useLayoutEffect(() => {
    const all = items()
    if (all.length === 0) {
      if (optionsRef.current.track === 'element') activeRef.current.element = null
      return
    }
    const { track = 'position', initialItem } = optionsRef.current
    const { index, element } = activeRef.current
    if (track === 'position') {
      activate(all, Math.min(index, all.length - 1))
      return
    }
    const kept = element && all.includes(element) ? element : (initialItem?.(all) ?? all[0])
    activate(all, all.indexOf(kept))
  })

  const onKeyDown = useCallback((event: KeyboardEvent<HTMLElement>) => {
    const all = items()
    const from = all.indexOf(event.target as HTMLElement)
    if (from < 0) return
    const next = moveRovingFocus(all, from, event.key, optionsRef.current)
    if (next === null) return
    event.preventDefault()
    activate(all, next)
  }, [])

  const onFocus = useCallback((event: FocusEvent<HTMLElement>) => {
    const all = items()
    const index = all.indexOf(event.target as HTMLElement)
    if (index < 0 || all[index] === activeRef.current.element) return
    activate(all, index)
  }, [])

  return { onKeyDown, onFocus }
}
