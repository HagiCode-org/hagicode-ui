'use client'

import * as React from 'react'
import { Switch as SwitchPrimitive } from 'radix-ui'

import { cn } from './utils.js'

export interface TextSwitchProps extends React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root> {
  checkedLabel: string
  uncheckedLabel: string
  size?: 'sm' | 'default'
}

const sizeClassName = {
  default: 'h-9 text-[0.6875rem]',
  sm: 'h-8 text-[0.6875rem]',
} as const

const thumbLabelClassName = {
  default: 'px-1.5',
  sm: 'px-1',
} as const

const thumbWidthMetrics = {
  default: {
    baseRem: 1.7,
    perUnitRem: 0.28,
    minRem: 2.35,
    maxRem: 4.1,
  },
  sm: {
    baseRem: 1.45,
    perUnitRem: 0.24,
    minRem: 2.05,
    maxRem: 3.65,
  },
} as const

const TRACK_PADDING_REM = 0.25
const ROOT_WIDTH_MULTIPLIER = 1.8

function getVisualUnits(label: string) {
  return Array.from(label).reduce((total, char) => {
    const code = char.codePointAt(0) ?? 0
    const isAscii = code <= 0x7f
    return total + (isAscii ? 0.62 : 1)
  }, 0)
}

const TextSwitch = React.forwardRef<React.ElementRef<typeof SwitchPrimitive.Root>, TextSwitchProps>(
  ({ checkedLabel, uncheckedLabel, className, size = 'default', onCheckedChange, style, checked, defaultChecked, ...props }, ref) => {
    const isControlled = checked !== undefined
    const [uncontrolledChecked, setUncontrolledChecked] = React.useState(Boolean(defaultChecked))
    const isChecked = isControlled ? checked : uncontrolledChecked
    const activeLabel = isChecked ? checkedLabel : uncheckedLabel

    const { baseRem, perUnitRem, minRem, maxRem } = thumbWidthMetrics[size]
    const longestLabelUnits = Math.max(getVisualUnits(checkedLabel), getVisualUnits(uncheckedLabel))
    const thumbWidthRem = Math.min(maxRem, Math.max(minRem, baseRem + longestLabelUnits * perUnitRem))
    const rootWidthRem = Number((thumbWidthRem * ROOT_WIDTH_MULTIPLIER).toFixed(3))
    const thumbTravelRem = Number(Math.max(0, rootWidthRem - thumbWidthRem - TRACK_PADDING_REM).toFixed(3))

    const handleCheckedChange = (nextChecked: boolean) => {
      if (!isControlled) {
        setUncontrolledChecked(nextChecked)
      }
      onCheckedChange?.(nextChecked)
    }

    return (
      <SwitchPrimitive.Root
        ref={ref}
        data-slot="text-switch"
        data-size={size}
        checked={isChecked}
        onCheckedChange={handleCheckedChange}
        className={cn(
          'peer group/text-switch relative inline-flex shrink-0 items-center overflow-hidden rounded-full border border-border/70 p-0.5 font-medium text-foreground shadow-sm outline-none transition-[background-color,border-color,box-shadow,opacity] focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] data-[state=unchecked]:border-accent/60 data-[state=unchecked]:bg-accent/55 data-[state=checked]:border-primary/60 data-[state=checked]:bg-primary/45 data-disabled:cursor-not-allowed data-disabled:opacity-50 motion-reduce:transition-none',
          sizeClassName[size],
          className,
        )}
        style={{
          ...style,
          width: `${rootWidthRem}rem`,
        }}
        {...props}
      >
        <SwitchPrimitive.Thumb
          data-slot="text-switch-thumb"
          className="pointer-events-none absolute inset-y-0.5 left-0.5 flex items-center justify-center rounded-full border border-border/60 bg-background/95 shadow-[0_1px_2px_var(--fx-ink-08),0_10px_18px_-18px_var(--fx-ink-45)] transition-transform motion-reduce:transition-none"
          style={{
            width: `${thumbWidthRem}rem`,
            transform: isChecked ? `translateX(${thumbTravelRem}rem)` : 'translateX(0)',
          }}
        >
          <span aria-hidden="true" className={cn('absolute inset-0 flex items-center justify-center whitespace-nowrap leading-none tracking-[-0.02em]', thumbLabelClassName[size])}>
            {activeLabel}
          </span>
        </SwitchPrimitive.Thumb>
      </SwitchPrimitive.Root>
    )
  },
)

TextSwitch.displayName = 'TextSwitch'

export { TextSwitch }
