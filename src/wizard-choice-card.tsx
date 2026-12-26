import { Check } from 'lucide-react'
import type { ReactNode } from 'react'

import { cn } from './utils.js'

/**
 * One option of a wizard `radiogroup`. Rendered as a native button with `role="radio"`, so
 * Space and Enter select it through the browser's own click path and a single click
 * produces exactly one `onSelect` call.
 */
export function WizardChoiceCard({
  label,
  description,
  icon,
  selected,
  disabled = false,
  onSelect,
  ariaLabel,
  className,
}: {
  label: string
  description?: string
  icon?: ReactNode
  selected: boolean
  disabled?: boolean
  onSelect: () => void
  /** Accessible name; defaults to `label`. */
  ariaLabel?: string
  className?: string
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      aria-label={ariaLabel ?? label}
      disabled={disabled}
      tabIndex={selected ? 0 : -1}
      data-slot="wizard-choice-card"
      data-selected={selected ? 'true' : 'false'}
      onClick={() => {
        if (!selected) {
          onSelect()
        }
      }}
      className={cn(
        'flex w-full min-w-0 items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors',
        'focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
        'disabled:cursor-not-allowed disabled:opacity-60',
        selected ? 'border-primary/50 bg-primary/10 text-foreground' : 'border-border/70 bg-background text-foreground hover:bg-muted/60',
        className,
      )}
    >
      {icon ? (
        <span aria-hidden="true" className="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center text-muted-foreground">
          {icon}
        </span>
      ) : null}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium leading-5">{label}</span>
        {description ? <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">{description}</span> : null}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'mt-1 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border',
          selected ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground/50',
        )}
      >
        {selected ? <Check className="h-2.5 w-2.5" /> : null}
      </span>
    </button>
  )
}
