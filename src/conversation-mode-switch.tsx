import * as React from 'react'
import { Eye, Pencil } from 'lucide-react'
import { Switch as SwitchPrimitive } from 'radix-ui'
import { cn } from './utils.js'

export interface ConversationModeSwitchProps extends React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root> {
  /** Read out while the switch is on: the conversation may change files. */
  checkedLabel?: string
  /** Read out while the switch is off: the conversation only reads. */
  uncheckedLabel?: string
  size?: 'sm' | 'default'
}

const sizeMetrics = {
  default: {
    root: 'h-9 w-[4.875rem]',
    icon: 'h-4 w-4',
    thumbWidthRem: 2.125,
    thumbTranslateRem: 2.375,
  },
  sm: {
    root: 'h-8 w-[4.375rem]',
    icon: 'h-3.5 w-3.5',
    thumbWidthRem: 1.875,
    thumbTranslateRem: 2.125,
  },
} as const

/** The switch between reading and editing above a composer: an eye and a pencil under one sliding thumb. */
const ConversationModeSwitch = React.forwardRef<React.ElementRef<typeof SwitchPrimitive.Root>, ConversationModeSwitchProps>(function ConversationModeSwitch(
  { checked, defaultChecked, onCheckedChange, checkedLabel = 'Edit mode', uncheckedLabel = 'Read-only mode', className, disabled, size = 'default', style, ...props },
  ref,
) {
  const isControlled = checked !== undefined
  const [uncontrolledChecked, setUncontrolledChecked] = React.useState(Boolean(defaultChecked))
  const isChecked = isControlled ? checked : uncontrolledChecked
  const metrics = sizeMetrics[size]

  const handleCheckedChange = (nextChecked: boolean) => {
    if (!isControlled) {
      setUncontrolledChecked(nextChecked)
    }

    onCheckedChange?.(nextChecked)
  }

  return (
    <SwitchPrimitive.Root
      ref={ref}
      checked={isChecked}
      disabled={disabled}
      onCheckedChange={handleCheckedChange}
      aria-valuetext={isChecked ? checkedLabel : uncheckedLabel}
      data-slot="conversation-mode-switch"
      data-conversation-mode={isChecked ? 'edit' : 'readonly'}
      className={cn(
        'group/conversation-mode relative inline-flex shrink-0 items-center rounded-full border p-1 outline-none transition-[background-color,border-color,box-shadow,opacity] focus-visible:ring-[3px] focus-visible:ring-ring/50 data-disabled:cursor-not-allowed data-disabled:opacity-50 motion-reduce:transition-none',
        isChecked
          ? 'border-emerald-700 bg-emerald-500/[0.12] text-emerald-800 shadow-[0_10px_24px_-20px_var(--fx-emerald-90)] dark:border-emerald-300 dark:bg-emerald-400/[0.14] dark:text-emerald-200'
          : 'border-sky-700 bg-sky-500/[0.12] text-sky-800 shadow-[0_10px_24px_-20px_var(--fx-sky-95)] dark:border-sky-300 dark:bg-sky-400/[0.14] dark:text-sky-200',
        metrics.root,
        className,
      )}
      style={style}
      {...props}
    >
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-y-1 left-1 rounded-full border bg-background/95 shadow-[0_8px_18px_-14px_var(--fx-ink-78)] transition-transform motion-reduce:transition-none',
          isChecked ? 'border-emerald-700 dark:border-emerald-400' : 'border-sky-600 dark:border-sky-400',
        )}
        style={{
          width: `${metrics.thumbWidthRem}rem`,
          transform: isChecked ? `translateX(${metrics.thumbTranslateRem}rem)` : 'translateX(0)',
        }}
      />

      <span className="relative z-[1] grid w-full grid-cols-2 items-center">
        <span
          aria-hidden="true"
          className={cn(
            'flex items-center justify-center transition-[color,opacity,transform] duration-200 motion-reduce:transition-none',
            !isChecked ? 'text-sky-700 opacity-100 dark:text-sky-200' : 'text-sky-800 opacity-72 dark:text-sky-200/50',
          )}
        >
          <Eye className={metrics.icon} />
        </span>

        <span
          aria-hidden="true"
          className={cn(
            'flex items-center justify-center transition-[color,opacity,transform] duration-200 motion-reduce:transition-none',
            isChecked ? 'text-emerald-800 opacity-100 dark:text-emerald-200' : 'text-emerald-800 opacity-72 dark:text-emerald-200/50',
          )}
        >
          <Pencil className={metrics.icon} />
        </span>
      </span>
    </SwitchPrimitive.Root>
  )
})

ConversationModeSwitch.displayName = 'ConversationModeSwitch'

export { ConversationModeSwitch }
