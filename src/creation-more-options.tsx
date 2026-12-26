import { useId, type ReactNode } from 'react'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './collapsible.js'
import { CollapsibleChevron } from './collapsible-chevron.js'
import { cn } from './utils.js'

export interface CreationMoreOptionsProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  children: ReactNode
  label?: string
  className?: string
}

/**
 * The collapsed "More options" disclosure of a creation form. Controlled: the form owns the open state so it can
 * collapse the section on reset. Children are unmounted while the section is closed.
 */
export function CreationMoreOptions({ open, onOpenChange, children, label = 'More options', className }: CreationMoreOptionsProps) {
  const contentId = useId()

  return (
    <Collapsible open={open} onOpenChange={onOpenChange} className={cn('grid gap-2 border-t border-border/50 pt-2', className)} data-testid="creation-more-options">
      <CollapsibleTrigger
        aria-controls={contentId}
        className="flex w-full min-w-0 items-center justify-between gap-2 rounded-md py-1 text-left text-sm font-medium text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="min-w-0 truncate">{label}</span>
        <CollapsibleChevron className="size-4 shrink-0 text-muted-foreground" />
      </CollapsibleTrigger>
      <CollapsibleContent id={contentId} className="grid gap-2">
        {children}
      </CollapsibleContent>
    </Collapsible>
  )
}
