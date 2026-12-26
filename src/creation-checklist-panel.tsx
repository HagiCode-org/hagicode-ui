import { useId, useState, type CSSProperties } from 'react'
import { Check, SlidersHorizontal, type LucideIcon } from 'lucide-react'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.js'
import { cn } from './utils.js'

/** One thing a form still needs, or has. */
export interface CreationChecklistItem {
  id: string
  label: string
  done: boolean
  /** The glyph of its chip. */
  icon?: LucideIcon
}

export interface CreationChecklistPanelProps {
  items: readonly CreationChecklistItem[]
  floatingStyle?: CSSProperties
  className?: string
  title?: string
  progressLabel?: (done: number, total: number) => string
  allCompleteLabel?: string
  doneLabel?: string
  notDoneLabel?: string
}

// The chip's check badge: it scales in on an exponential ease-out (about 260 ms) when its item becomes done and leaves
// quickly (about 140 ms) when it stops being done. Only opacity and scale move; reduced motion removes the transition.
const BADGE_MOTION_CLASS = cn(
  'transition-[opacity,scale] motion-reduce:transition-none',
  'opacity-0 scale-[0.4] duration-[140ms] ease-out',
  'group-data-[done=true]:opacity-100 group-data-[done=true]:scale-100 group-data-[done=true]:duration-[260ms] group-data-[done=true]:ease-[cubic-bezier(0.22,1,0.36,1)]',
)

export function countDoneChecklistItems(items: readonly CreationChecklistItem[]): number {
  return items.filter((item) => item.done).length
}

/**
 * Required-content checklist of a creation form (`creation-checklist-panel.css`), shown as one row: title and
 * progress on the left, one icon chip per item on the right. The items do not depend on each other, so progress is not
 * drawn as a path: a chip is either filled with a check or dashed and open, and the count reads at a glance. Hovering
 * or focusing a chip names the item and its state. State follows the form's own validation and cannot be changed here.
 */
export function CreationChecklistPanel({
  items,
  floatingStyle,
  className,
  title = 'Required content',
  progressLabel = (done, total) => `${done} of ${total} done`,
  allCompleteLabel = 'All required content is ready',
  doneLabel = 'Done',
  notDoneLabel = 'Not done',
}: CreationChecklistPanelProps) {
  const titleId = useId()
  const total = items.length
  const done = countDoneChecklistItems(items)
  const allComplete = total > 0 && done === total

  // The seal plays when the list goes from incomplete to complete while it is open, never for a list that mounts complete.
  const [wasComplete, setWasComplete] = useState(allComplete)
  const [sealCount, setSealCount] = useState(0)
  if (wasComplete !== allComplete) {
    setWasComplete(allComplete)
    if (allComplete) {
      setSealCount((count) => count + 1)
    }
  }

  const summary = allComplete ? allCompleteLabel : progressLabel(done, total)

  return (
    <section
      role="region"
      aria-labelledby={titleId}
      data-testid="creation-checklist-panel"
      data-layout="floating"
      className={cn('@container flex items-center gap-3 overflow-hidden rounded-2xl border border-border/50 bg-popover/98 px-3 shadow-xl', className)}
      style={floatingStyle}
    >
      {/* Title and description share one line. When the rail is narrow the full sentence gives way to a compact count; the sentence stays in the live region. */}
      <div className="flex min-w-0 flex-1 items-baseline gap-2">
        <h2 id={titleId} className="min-w-0 truncate text-sm font-semibold leading-5 text-foreground" title={title}>
          {title}
        </h2>
        {/* One live region for the summary: screen readers announce its text when the state changes, including the all-complete string. */}
        <p
          aria-live="polite"
          className={cn('shrink-0 text-xs font-medium leading-4 tabular-nums @max-[32rem]:sr-only', allComplete ? 'text-foreground' : 'text-muted-foreground')}
          data-testid="creation-checklist-progress"
          data-complete={allComplete ? 'true' : 'false'}
        >
          <span key={summary} className="creation-checklist-count inline-block">
            {summary}
          </span>
        </p>
        <span
          aria-hidden="true"
          data-testid="creation-checklist-count"
          className={cn('hidden shrink-0 text-xs font-medium leading-4 tabular-nums @max-[32rem]:inline', allComplete ? 'text-emerald-800 dark:text-emerald-400' : 'text-muted-foreground')}
        >
          <span key={done} className="creation-checklist-count inline-block">
            {done}
          </span>
          /{total}
        </span>
      </div>

      <ul
        // Seven or more chips tighten up so the title keeps some room in the narrowest rail.
        className={cn('flex shrink-0 items-center', total > 6 ? 'gap-0.5' : 'gap-1')}
        data-testid="creation-checklist-items"
        aria-labelledby={titleId}
      >
        {items.map((item, index) => {
          const Icon = item.icon ?? SlidersHorizontal
          const stateText = item.done ? doneLabel : notDoneLabel
          return (
            <li key={item.id} data-testid="creation-checklist-item" data-label={item.label} data-done={item.done ? 'true' : 'false'} className="group relative">
              <Tooltip>
                <TooltipTrigger asChild>
                  <span
                    // Keyboard users reach the same tooltip as hover; the chip itself has no action.
                    tabIndex={0}
                    role="img"
                    aria-label={`${item.label}: ${stateText}`}
                    className={cn(
                      // The global `*` transition rule would still fade inherited colours, so reduced motion clears descendants too.
                      'relative grid size-[1.375rem] place-items-center rounded-md border transition-colors duration-200 motion-reduce:transition-none motion-reduce:[&_*]:transition-none',
                      'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-popover',
                      // Open chips are the work left: dashed and full strength. Done chips settle into a filled green tint.
                      'border-dashed border-border bg-transparent text-foreground hover:border-foreground/40',
                      'group-data-[done=true]:border-solid group-data-[done=true]:border-emerald-600/40 group-data-[done=true]:bg-emerald-600/10 group-data-[done=true]:text-emerald-700 dark:group-data-[done=true]:text-emerald-300',
                    )}
                  >
                    <Icon aria-hidden="true" className="size-3.5" strokeWidth={2} />
                    <span
                      aria-hidden="true"
                      data-icon="check"
                      data-visible={item.done ? 'true' : 'false'}
                      className={cn(
                        'absolute -bottom-1 -right-1 grid size-3 place-items-center rounded-full bg-[var(--status-success-dark,var(--status-success))] text-[var(--fx-white)] ring-2 ring-popover',
                        BADGE_MOTION_CLASS,
                      )}
                    >
                      <Check className="size-2" strokeWidth={4} />
                    </span>
                    {allComplete && sealCount > 0 ? (
                      <span
                        key={sealCount}
                        aria-hidden="true"
                        data-testid="creation-checklist-seal"
                        className="creation-checklist-seal border-emerald-700 dark:border-emerald-500"
                        style={{ '--seal-index': index } as CSSProperties}
                      />
                    ) : null}
                  </span>
                </TooltipTrigger>
                <TooltipContent side="bottom" sideOffset={8} className="z-[80] flex-col items-start gap-0.5">
                  <span className="font-medium">{item.label}</span>
                  <span className="inline-flex items-center gap-1.5 opacity-80">
                    <span aria-hidden="true" className={cn('size-1.5 rounded-full', item.done ? 'bg-[var(--status-success)]' : 'border border-current')} />
                    {stateText}
                  </span>
                </TooltipContent>
              </Tooltip>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
