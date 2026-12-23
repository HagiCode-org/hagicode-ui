import { CircleHelp } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from './utils.js'

import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.js'

interface InlineHelpTooltipProps {
  content: ReactNode
  label: string
  side?: 'top' | 'right' | 'bottom' | 'left'
  align?: 'start' | 'center' | 'end'
  className?: string
  /** Test id placed on the trigger button. */
  testId?: string
}

export function InlineHelpTooltip({ content, label, side = 'top', align = 'start', className, testId }: InlineHelpTooltipProps) {
  return (
    <Tooltip delayDuration={200}>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          data-testid={testId}
          className={cn(
            'inline-flex h-5 w-5 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70 focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            className,
          )}
        >
          <CircleHelp className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </TooltipTrigger>
      <TooltipContent
        side={side}
        align={align}
        sideOffset={8}
        className="max-w-[18rem] rounded-lg border border-border/60 bg-popover/98 px-3 py-2 text-left text-xs leading-relaxed text-popover-foreground shadow-lg"
      >
        {content}
      </TooltipContent>
    </Tooltip>
  )
}
