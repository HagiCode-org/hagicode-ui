import { useLayoutEffect, useRef, useState, type RefObject } from 'react'

/** How long a row that left the queue stays on screen to play its exit. */
export const QUEUE_ROW_EXIT_MS = 180
const QUEUE_CLOSE_UP_MS = 220
const QUEUE_EASE = 'cubic-bezier(0.16, 1, 0.3, 1)'

export type QueueRowPhase = 'steady' | 'enter' | 'exit'

export interface QueueRowItem<T> {
  key: string
  row: T
}

export interface QueueRowView<T> extends QueueRowItem<T> {
  phase: QueueRowPhase
  /** Why the row left: set only while `phase` is `exit` */
  exitKind?: string
}

const prefersReducedMotion = (): boolean => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Stable keys for queue rows. A row is identified by its execution id; a row without one falls back to when it was queued
 * and what it says, with a counter so two identical messages stay distinct. The position is never part of the key: it
 * changes every time the row ahead of it leaves.
 */
export function buildQueueRowKeys<T>(rows: readonly T[], identify: (row: T) => { id?: string | null; fallback: string }): QueueRowItem<T>[] {
  const seen = new Map<string, number>()
  return rows.map((row) => {
    const { id, fallback } = identify(row)
    const base = id ? `id:${id}` : `fb:${fallback}`
    const n = seen.get(base) ?? 0
    seen.set(base, n + 1)
    return { key: n === 0 ? base : `${base}#${n}`, row }
  })
}

/**
 * Keeps rows that just left the list on screen long enough to exit, and marks rows that joined while the list is open so
 * they can arrive. Nothing animates while `active` is false (the popover is closed) or under reduced motion: the list is
 * then exactly the incoming rows.
 */
export function useRetainedRows<T>(items: readonly QueueRowItem<T>[], active: boolean, getExitKind?: (key: string) => string | undefined): QueueRowView<T>[] {
  const previous = useRef<QueueRowItem<T>[]>([...items])
  const entered = useRef<Set<string>>(new Set())
  const [leaving, setLeaving] = useState<{ item: QueueRowItem<T>; index: number; exitKind?: string }[]>([])
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map())
  const animate = active && !prefersReducedMotion()

  useLayoutEffect(() => {
    const before = previous.current
    previous.current = [...items]

    if (!animate) {
      entered.current.clear()
      timers.current.forEach((timer) => clearTimeout(timer))
      timers.current.clear()
      setLeaving((current) => (current.length === 0 ? current : []))
      return
    }

    const nowKeys = new Set(items.map((item) => item.key))
    const beforeKeys = new Set(before.map((item) => item.key))

    items.forEach((item) => {
      if (!beforeKeys.has(item.key)) {
        entered.current.add(item.key)
      }
    })
    entered.current.forEach((key) => {
      if (!nowKeys.has(key)) {
        entered.current.delete(key)
      }
    })

    const removed = before.map((item, index) => ({ item, index })).filter(({ item }) => !nowKeys.has(item.key))
    if (removed.length === 0) {
      return
    }

    setLeaving((current) => [
      ...current,
      ...removed.filter(({ item }) => !current.some((entry) => entry.item.key === item.key)).map(({ item, index }) => ({ item, index, exitKind: getExitKind?.(item.key) })),
    ])
    removed.forEach(({ item }) => {
      const timer = setTimeout(() => {
        timers.current.delete(item.key)
        setLeaving((current) => current.filter((entry) => entry.item.key !== item.key))
      }, QUEUE_ROW_EXIT_MS)
      timers.current.set(item.key, timer)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, animate])

  useLayoutEffect(
    () => () => {
      timers.current.forEach((timer) => clearTimeout(timer))
      timers.current.clear()
    },
    [],
  )

  // A row that was not in the list at the last commit is arriving now; the effect then remembers it so it stays marked.
  const knownBefore = new Set(previous.current.map((item) => item.key))
  const views: QueueRowView<T>[] = items.map((item) => ({
    ...item,
    phase: animate && (entered.current.has(item.key) || !knownBefore.has(item.key)) ? 'enter' : 'steady',
  }))
  if (animate) {
    ;[...leaving]
      .sort((a, b) => a.index - b.index)
      .forEach(({ item, index, exitKind }) => {
        if (views.some((view) => view.key === item.key)) {
          return
        }
        views.splice(Math.min(index, views.length), 0, { ...item, phase: 'exit', exitKind })
      })
  }
  return views
}

/**
 * Once a row has left, the rows below close up with a transform (FLIP), so the list never jumps. Rows are found by
 * `data-queue-key` inside the list element and measured with `offsetTop`, which a transform does not move and a scroll does
 * not change, so a scrolled list never animates by mistake.
 */
export function useQueueCloseUp(listRef: RefObject<HTMLElement | null>, signature: string): void {
  const tops = useRef<Map<string, number>>(new Map())

  useLayoutEffect(() => {
    const list = listRef.current
    if (!list) {
      return
    }
    const next = new Map<string, number>()
    const reduced = prefersReducedMotion()
    list.querySelectorAll<HTMLElement>('[data-queue-key]').forEach((el) => {
      const key = el.dataset.queueKey ?? ''
      const top = el.offsetTop
      next.set(key, top)
      const was = tops.current.get(key)
      const phase = el.dataset.phase
      if (reduced || was === undefined || phase === 'enter' || phase === 'exit' || typeof el.animate !== 'function') {
        return
      }
      const delta = was - top
      if (Math.abs(delta) > 1) {
        el.animate([{ transform: `translateY(${delta}px)` }, { transform: 'translateY(0)' }], {
          duration: QUEUE_CLOSE_UP_MS,
          easing: QUEUE_EASE,
        })
      }
    })
    tops.current = next
  }, [listRef, signature])
}
