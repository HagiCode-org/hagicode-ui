import { memo, type ComponentType } from 'react'
import { cn } from './utils.js'

export interface ProjectWorkspaceNavItem<TValue extends string = string> {
  value: TValue
  label: string
  icon: ComponentType<{ className?: string; 'aria-hidden'?: 'true' }>
  /** The button's `data-tour`. */
  'data-tour'?: string
  testId?: string
}

export interface ProjectWorkspaceNavProps<TValue extends string = string> {
  items: readonly ProjectWorkspaceNavItem<TValue>[]
  onSelect: (value: TValue) => void
  /** Accessible name of the group. */
  label?: string
  className?: string
  testId?: string
}

function Nav<TValue extends string>({ items, onSelect, label = 'Project sections', className, testId = 'workspace-nav' }: ProjectWorkspaceNavProps<TValue>) {
  return (
    <div
      role="group"
      aria-label={label}
      data-testid={testId}
      // A list around it may move between its cards with the arrows; leave them to the strip so focus does not jump.
      onKeyDown={(event) => {
        if (event.key.startsWith('Arrow') || event.key === 'Home' || event.key === 'End') event.stopPropagation()
      }}
      className={cn('flex flex-wrap gap-1 rounded-lg border border-border bg-muted/40 p-1', className)}
    >
      {items.map(({ value, label: itemLabel, icon: Icon, 'data-tour': tour, testId: itemTestId }) => (
        <button
          key={value}
          type="button"
          data-testid={itemTestId}
          data-tour={tour}
          title={itemLabel}
          onClick={() => onSelect(value)}
          className="flex h-7 flex-auto items-center justify-center gap-1 whitespace-nowrap rounded-md px-1.5 text-xs font-medium text-muted-foreground outline-none transition-colors hover:bg-background hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Icon className="size-3.5 shrink-0" aria-hidden="true" />
          <span>{itemLabel}</span>
        </button>
      ))}
    </div>
  )
}

/** Direct entries into the sections of one project, drawn under its card. */
export const ProjectWorkspaceNav = memo(Nav) as typeof Nav
