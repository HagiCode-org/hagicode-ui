import { useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { RollingNumber } from './rolling-number.js'

type CountUpProps = {
  value: number
  format: (value: number) => string
  /** Time the count waits before it starts, so it runs after the panel it sits in has arrived. */
  delayMs?: number
  /** Shows the value at once; reduced motion does the same. */
  disabled?: boolean
  className?: string
}

/**
 * A figure that counts up from zero when it first appears and rolls from the number on screen whenever it changes
 * later. The roll is `RollingNumber`'s, so the digits behave the same wherever it is used. The figure
 * is hidden from assistive technology while it runs; a visually hidden copy carries the real value.
 */
export function CountUp({ value, format, delayMs = 0, disabled = false, className }: CountUpProps) {
  const prefersReducedMotion = useReducedMotion()
  const still = disabled || prefersReducedMotion === true
  const [shown, setShown] = useState(still ? value : 0)

  useEffect(() => {
    if (still) {
      setShown(value)
      return
    }

    // The first value waits for the delay; later values roll at once from wherever the figure is.
    const timer = window.setTimeout(() => setShown(value), shown === 0 && value !== 0 ? delayMs : 0)
    return () => window.clearTimeout(timer)
    // `shown` is deliberately not a dependency: it is the output of this effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, still, delayMs])

  return (
    <span className={className}>
      <RollingNumber value={shown} format={format} />
      <span className="sr-only">{format(value)}</span>
    </span>
  )
}
