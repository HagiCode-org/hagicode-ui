import { useId, type ReactNode } from 'react'

import { cn } from './utils.js'

import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.js'

type DisabledTooltipWrapperProps = {
  disabled: boolean
  content: ReactNode
  children: ReactNode
  triggerClassName?: string
}

/**
 * A disabled control that has a reason keeps the
 * reason reachable: the wrapper is a focus stop, its accessible description is the reason text, and the tooltip opens
 * on focus as well as on hover. A disabled button cannot take focus, so the wrapper is where a keyboard user lands.
 */
export function DisabledTooltipWrapper({ disabled, content, children, triggerClassName }: DisabledTooltipWrapperProps) {
  const reasonId = useId()

  if (!disabled) {
    return <>{children}</>
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          data-disabled-reason=""
          tabIndex={0}
          aria-describedby={reasonId}
          className={cn('inline-flex rounded-lg focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50', triggerClassName)}
        >
          {children}
          <span id={reasonId} className="sr-only">
            {content}
          </span>
        </span>
      </TooltipTrigger>
      <TooltipContent>{content}</TooltipContent>
    </Tooltip>
  )
}
