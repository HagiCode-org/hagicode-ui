import type { ComponentProps, ReactNode } from 'react'
import { DropletIcon, type DropletGlyph } from './droplet-icon.js'
import { Popover, PopoverContent, PopoverTrigger } from './popover.js'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.js'
import { cn } from './utils.js'

/** The wording of the reminder that opens from the chip. */
export interface HydrationReminderText {
  title: string
  message: string
  body: string
  themeName: string
  primaryAction: string
  secondaryAction: string
}

export interface HydrationReminderChipProps {
  /** Remaining share of the interval, from 0 to 1. */
  level: number
  /** How loud the chip is; `alert` also breathes. The app maps the level to it. */
  emphasis: 'quiet' | 'live' | 'alert'
  /** Accessible name of the chip and its glyph. */
  label: string
  iconToken?: DropletGlyph
  /** Shown on hover and focus, such as `HydrationPopover`. */
  summary: ReactNode
  reminder: HydrationReminderText
  open: boolean
  onOpenChange: (open: boolean) => void
  onPrimaryAction: () => void
  onSecondaryAction: () => void
  /** Attributes of the chip button, such as a guided-tour anchor. */
  triggerProps?: ComponentProps<'button'> & { [key: `data-${string}`]: string | undefined }
  testIdPrefix?: string
  className?: string
}

/**
 * A status bar chip that shows how much of a break interval is left, with a status card on hover and the reminder on
 * click. The chip's surface is the app's `statusbar-chip` class; timing and state stay in the app.
 */
export function HydrationReminderChip({
  level,
  emphasis,
  label,
  iconToken,
  summary,
  reminder,
  open,
  onOpenChange,
  onPrimaryAction,
  onSecondaryAction,
  triggerProps,
  testIdPrefix = 'hydration-reminder',
  className,
}: HydrationReminderChipProps) {
  return (
    // The visible chip is the popover's trigger, so focus has somewhere to return when the reminder closes.
    <Popover open={open} onOpenChange={onOpenChange}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <button
              type="button"
              {...triggerProps}
              data-hagicode-floating-layer="hydration-reminder-trigger"
              data-testid={`${testIdPrefix}-indicator`}
              data-tone="info"
              data-emphasis={emphasis}
              className={cn('statusbar-chip statusbar-chip--icon', className)}
              aria-label={label}
            >
              <DropletIcon waterLevel={level} color="var(--chip-ink)" isUrgent={emphasis === 'alert'} iconToken={iconToken} ariaLabel={label} />
            </button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent data-hagicode-floating-layer="hydration-reminder-tooltip" side="top" align="center" sideOffset={4} className="shell-floating-tooltip border border-border/60 p-0 text-popover-foreground shadow-lg">
          {summary}
        </TooltipContent>
      </Tooltip>
      <PopoverContent
        side="top"
        align="center"
        sideOffset={8}
        data-testid={`${testIdPrefix}-popover`}
        className="shell-floating-surface w-80 max-w-[calc(100vw-2rem)] border border-border/60 p-4 shadow-lg"
        onOpenAutoFocus={(event) => event.preventDefault()}
      >
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full" style={{ backgroundColor: 'color-mix(in oklab, var(--status-info) 16%, var(--background) 84%)' }}>
            <DropletIcon waterLevel={0} color="var(--status-info)" size={32} iconToken={iconToken} ariaLabel={reminder.title} />
          </div>
          <p className="mb-1 text-sm font-semibold text-foreground">{reminder.title}</p>
          <h3 className="mb-2 text-lg font-semibold text-foreground">{reminder.message}</h3>
          <p className="mb-2 text-sm text-muted-foreground">{reminder.body}</p>
          <p className="mb-4 text-xs text-muted-foreground">{reminder.themeName}</p>
          <div className="flex justify-center gap-2">
            <button type="button" onClick={onSecondaryAction} className="px-4 py-2 text-sm text-muted-foreground hover:text-foreground">
              {reminder.secondaryAction}
            </button>
            <button type="button" onClick={onPrimaryAction} className="rounded-md px-4 py-2 text-sm text-primary-foreground" style={{ backgroundColor: 'var(--status-info)' }}>
              {reminder.primaryAction}
            </button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
