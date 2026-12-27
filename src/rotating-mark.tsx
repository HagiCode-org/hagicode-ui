import { Fragment, useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { useDocumentVisibility } from './use-document-visibility.js'
import { cn } from './utils.js'

/** Length of the crossfade in `rotating-mark.css`; the leaving mark is removed once it has faded. */
const FADE_MS = 300

export interface UseRotatingKeyOptions<Key extends string> {
  /** The first key. */
  initial: () => Key
  /** The key after `current`. */
  next: (current: Key) => Key
  /** Turns rotation off without unmounting. */
  enabled?: boolean
  intervalMs?: number
}

/**
 * A key that changes every interval while the page is visible. Hiding the page stops the interval, and showing it
 * again starts a full one.
 */
export function useRotatingKey<Key extends string>({ initial, next, enabled = true, intervalMs = 60_000 }: UseRotatingKeyOptions<Key>): Key {
  const [key, setKey] = useState(initial)
  const visible = useDocumentVisibility()
  const nextRef = useRef(next)
  nextRef.current = next

  useEffect(() => {
    if (!enabled || !visible) return undefined
    const timer = window.setInterval(() => setKey((current) => nextRef.current(current)), intervalMs)
    return () => window.clearInterval(timer)
  }, [enabled, visible, intervalMs])

  return key
}

export interface RotatingMarkProps extends Omit<ComponentProps<'span'>, 'children'> {
  markKey: string
  /** Draws one mark. Give its root `className`, which places it and fades it. */
  renderMark: (markKey: string, className: string) => ReactNode
  /** False draws `fallback`, while the pictures are not there yet. */
  ready?: boolean
  fallback?: ReactNode
  /** Swaps at once instead of fading. */
  reducedMotion?: boolean
}

/** A logo slot that crossfades when `markKey` changes. Needs `rotating-mark.css`. */
export function RotatingMark({ markKey, renderMark, ready = true, fallback, reducedMotion = false, className, ...props }: RotatingMarkProps) {
  // The previous mark is kept in the same render as the change, so the fade starts on the frame the new one appears.
  const [transition, setTransition] = useState<{ current: string; previous: string | null }>({ current: markKey, previous: null })
  if (transition.current !== markKey) {
    setTransition({ current: markKey, previous: transition.current })
  }
  const previousKey = reducedMotion ? null : transition.previous

  useEffect(() => {
    if (transition.previous === null || reducedMotion) return undefined
    const timer = window.setTimeout(() => setTransition((state) => ({ ...state, previous: null })), FADE_MS)
    return () => window.clearTimeout(timer)
  }, [transition, reducedMotion])

  if (!ready) return <>{fallback}</>

  return (
    <span data-slot="rotating-mark" className={cn('relative z-10 block h-6.5 w-6.5', className)} {...props}>
      {previousKey !== null && <Fragment key={`previous-${previousKey}`}>{renderMark(previousKey, 'rotating-mark-leaving absolute left-0 top-0')}</Fragment>}
      <Fragment key={`current-${markKey}`}>{renderMark(markKey, cn('absolute left-0 top-0', previousKey !== null && 'rotating-mark-entering'))}</Fragment>
    </span>
  )
}
