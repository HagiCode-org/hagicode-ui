import { Check, ChevronLeft, ChevronRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Button } from './button.js'
import { cn } from './utils.js'

export interface IconGroupItem {
  key: string
  /** Accessible name and tooltip of the choice. */
  label: string
}

export interface IconGroupBrowserProps {
  /** Zero-based group on screen. */
  group: number
  groupCount: number
  /** Called with the new group, already wrapped to the range, when the previous or next control is used. */
  onGroupChange: (group: number) => void
  groupLabel?: (group: number) => string
  /** The choices of the group on screen. */
  items: readonly IconGroupItem[]
  renderIcon: (key: string) => ReactNode
  /** Key of the selected icon. Its button is pressed when it is in the group on screen. */
  selected: string | null
  onSelect: (key: string) => void
  gridClassName?: string
  /** A status line under the grid, announced politely. Leave it out for no line. */
  summary?: ReactNode
  /** `drawer` marks the selected icon with a check mark, so the state does not depend on colour alone. */
  variant?: 'dialog' | 'drawer'
  previousLabel?: string
  nextLabel?: string
  groupSelectLabel?: string
}

/**
 * A large icon library browsed one group at a time: a group row (previous, select, next), the icons of the group and an
 * optional summary line. Controlled, and every control is a button or a native select.
 */
export function IconGroupBrowser({
  group,
  groupCount,
  onGroupChange,
  groupLabel = (index) => `Group ${index + 1}`,
  items,
  renderIcon,
  selected,
  onSelect,
  gridClassName = 'grid-cols-10',
  summary,
  variant = 'dialog',
  previousLabel = 'Previous group',
  nextLabel = 'Next group',
  groupSelectLabel = 'Group',
}: IconGroupBrowserProps) {
  const isDrawer = variant === 'drawer'
  const showGroup = (next: number) => onGroupChange((next + groupCount) % groupCount)

  return (
    <>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" aria-label={previousLabel} onClick={() => showGroup(group - 1)}>
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </Button>
        <select aria-label={groupSelectLabel} value={group} onChange={(event) => onGroupChange(Number(event.target.value))} className="h-9 min-w-0 flex-1 rounded-md border border-input bg-background px-2 text-sm">
          {Array.from({ length: groupCount }, (_, index) => (
            <option key={index} value={index}>
              {groupLabel(index)}
            </option>
          ))}
        </select>
        <Button variant="outline" size="icon" aria-label={nextLabel} onClick={() => showGroup(group + 1)}>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>

      <div role="group" aria-label={groupLabel(group)} className={cn('grid gap-2', gridClassName)}>
        {items.map(({ key, label }) => {
          const isSelected = key === selected
          return (
            <button
              key={key}
              type="button"
              aria-pressed={isSelected}
              aria-label={label}
              title={label}
              onClick={() => onSelect(key)}
              className={cn(
                'flex items-center justify-center rounded-md border p-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                isDrawer && 'relative',
                isSelected ? (isDrawer ? 'border-primary bg-primary/10' : 'border-primary bg-primary/10 ring-1 ring-primary') : 'border-border hover:bg-muted',
              )}
            >
              {renderIcon(key)}
              {isDrawer && isSelected ? (
                <span aria-hidden="true" className="absolute right-0.5 top-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="size-3" aria-hidden="true" />
                </span>
              ) : null}
            </button>
          )
        })}
      </div>

      {summary !== undefined && summary !== null ? (
        <p className="min-h-5 text-sm text-muted-foreground" aria-live="polite">
          {summary}
        </p>
      ) : null}
    </>
  )
}
