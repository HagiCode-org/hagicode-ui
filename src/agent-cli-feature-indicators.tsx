import type { LucideIcon } from 'lucide-react'
import { useId } from 'react'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.js'
import { cn } from './utils.js'

/** One capability of an agent CLI, in the order it is drawn. */
export interface AgentCliFeatureSlot {
  id: string
  icon: LucideIcon
  supported: boolean
  /** The whole state, such as "Chat: supported". It names the slot and fills its tooltip. */
  label: string
  /** Why the slot is in that state, added to its tooltip and description. */
  reason?: string | null
}

/**
 * Fixed slots, one per capability: filled when supported and dashed and muted when not. Each slot names its state for
 * assistive technology and in a tooltip, so state never depends on colour alone.
 */
export function AgentCliFeatureIndicators({ slots }: { slots: readonly AgentCliFeatureSlot[] }) {
  const reasonIdPrefix = useId()

  return (
    <div className="flex items-center gap-1.5" data-testid="agent-cli-feature-indicators">
      {slots.map(({ id, icon: Icon, supported, label, reason }) => (
        <Tooltip key={id}>
          <TooltipTrigger asChild>
            <span
              role="img"
              tabIndex={0}
              aria-label={label}
              aria-describedby={reason ? `${reasonIdPrefix}-${id}-reason` : undefined}
              data-feature={id}
              data-supported={supported ? 'true' : 'false'}
              className={cn(
                'inline-flex size-7 items-center justify-center rounded-md border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                supported ? 'border-border bg-muted/40 text-foreground' : 'border-dashed border-border/60 text-muted-foreground/80',
              )}
            >
              <Icon className="size-3.5" aria-hidden="true" />
              {reason ? (
                <span id={`${reasonIdPrefix}-${id}-reason`} className="sr-only">
                  {reason}
                </span>
              ) : null}
            </span>
          </TooltipTrigger>
          <TooltipContent side="top">
            {reason ? (
              <span className="flex flex-col gap-1">
                <span>{label}</span>
                <span>{reason}</span>
              </span>
            ) : (
              label
            )}
          </TooltipContent>
        </Tooltip>
      ))}
    </div>
  )
}
