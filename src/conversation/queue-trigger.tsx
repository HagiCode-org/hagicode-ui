import React, { forwardRef, useState } from 'react'
import { ChevronDown, ListOrdered } from 'lucide-react'
import { cn } from '../utils.js'

/**
 * The queue length. It rolls once when the number changes (up when a message joins, down when one leaves) and never on
 * first render, so a composer that mounts with a queue stays still.
 *
 * Styles: `@hagicode/ui/queue.css`.
 */
export const QueueCount: React.FC<{ count: number }> = ({ count }) => {
  const [seen, setSeen] = useState<{ count: number; roll: 'up' | 'down' | null }>({ count, roll: null })
  if (seen.count !== count) {
    setSeen({ count, roll: count > seen.count ? 'up' : 'down' })
  }
  return (
    <span key={count} className="queue-count" data-roll={seen.roll ?? undefined} data-testid="queue-count">
      {count}
    </span>
  )
}

export interface QueueTriggerProps extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  count: number
  /** Accessible name, also the tooltip: "Queued 3" */
  label: string
  /** True when the trigger is the right half of a split button beside the stop control */
  joined?: boolean
}

/** The composer's queue button: one look for the split form and the stand-alone form. It is the popover trigger. */
export const QueueTrigger = forwardRef<HTMLButtonElement, QueueTriggerProps>(({ count, label, joined = false, className, ...props }, ref) => (
  <button
    ref={ref}
    type="button"
    aria-label={label}
    title={label}
    data-joined={joined ? 'true' : undefined}
    className={cn('queue-surface queue-trigger h-9 3xl:h-11 rounded-xl px-3', joined ? 'px-2.5' : 'min-w-[5.25rem]', className)}
    {...props}
  >
    <ListOrdered className="h-4 w-4" aria-hidden="true" />
    <QueueCount count={count} />
    <ChevronDown className="queue-trigger__chevron h-4 w-4" aria-hidden="true" />
  </button>
))
QueueTrigger.displayName = 'QueueTrigger'
