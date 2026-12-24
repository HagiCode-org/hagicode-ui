import { useEffect, useState } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import { cn } from './utils.js'

/** Length of one roll in seconds; keep it at one second or less. */
export const ROLLING_NUMBER_DURATION_SECONDS = 0.6

/** Numbers between the start and the end of a roll that are formatted to find the widest text it can show. */
const WIDTH_PROBES = 12

export interface RollingNumberProps {
  value: number
  /** Pure formatter, called once per animation frame with the number on screen. */
  format: (value: number) => string
  /**
   * Names the width group of a value. Texts in one group share a width floor: the widest text any of them has shown,
   * so a number whose length wobbles while it rolls ("10M", "10.1M") never moves what sits next to it. The floor starts
   * over when the group changes ("999.9K" to "1M"). Without it the floor lasts as long as the number is mounted.
   */
  widthGroup?: (value: number) => string
  className?: string
}

function widest(texts: readonly string[]): string {
  return texts.reduce((longest, text) => (text.length > longest.length ? text : longest), '')
}

/** The numbers a roll from `from` to `to` can show: both ends and evenly spread numbers between them. */
function rollValues(from: number, to: number): number[] {
  const values = [from, to]
  for (let probe = 1; probe < WIDTH_PROBES; probe += 1) {
    values.push(from + ((to - from) * probe) / WIDTH_PROBES)
  }
  return values
}

/**
 * Shows `format(value)` and, when `value` changes, rolls from the number currently on screen to the new
 * one. A new instance shows its first value as is, and reduced motion jumps straight to the new value.
 *
 * Frames write the text through a MotionValue, so the roll never re-renders React. The span is hidden
 * from assistive technology: callers put `format(value)` of the final value in the accessible name.
 *
 * The box is as wide as the widest text the number has shown in its width group, and while a roll runs also as wide as
 * the widest text the roll passes through, even in another group. An invisible copy of that text, drawn by the root's
 * `::before` from `data-sizer`, shares the one grid cell with the live text, so the live text can change length freely
 * without the box, and everything laid out beside it, moving.
 */
export function RollingNumber({ value, format, widthGroup, className }: RollingNumberProps) {
  const current = useMotionValue(value)
  const text = useTransform(current, format)
  const prefersReducedMotion = useReducedMotion()
  // The widest text shown so far in the group of the current value.
  const [floor, setFloor] = useState(() => ({ group: widthGroup?.(value) ?? '', text: format(value) }))
  // The widest text of the roll that is running, empty while none is.
  const [rollText, setRollText] = useState('')
  const [seenValue, setSeenValue] = useState(value)

  // Noticed while rendering, so the box is wide enough in the very frame the roll starts in.
  if (seenValue !== value) {
    const group = widthGroup?.(value) ?? ''
    const values = rollValues(current.get(), value)
    const inGroup = values.filter((frame) => (widthGroup?.(frame) ?? '') === group).map(format)
    setSeenValue(value)
    setFloor((previous) => ({ group, text: widest(previous.group === group ? [previous.text, ...inGroup] : inGroup) }))
    setRollText(prefersReducedMotion ? '' : widest(values.map(format)))
  }

  useEffect(() => {
    if (current.get() === value) {
      return undefined
    }

    if (prefersReducedMotion) {
      current.set(value)
      return undefined
    }

    let cancelled = false
    // `animate` starts from the number on screen, so a roll that is interrupted continues from there.
    const controls = animate(current, value, {
      duration: ROLLING_NUMBER_DURATION_SECONDS,
      ease: 'easeOut',
      onComplete: () => {
        if (!cancelled) {
          // Land on the exact target so the last frame never shows floating-point residue.
          current.set(value)
          setRollText('')
        }
      },
    })

    return () => {
      cancelled = true
      controls.stop()
    }
  }, [current, prefersReducedMotion, value])

  return (
    <span
      aria-hidden="true"
      data-sizer={widest([floor.text, format(value), rollText])}
      className={cn('tabular-nums inline-grid', 'before:invisible before:col-start-1 before:row-start-1 before:h-0 before:overflow-hidden before:content-[attr(data-sizer)]', className)}
    >
      <motion.span className="col-start-1 row-start-1">{text}</motion.span>
    </span>
  )
}
