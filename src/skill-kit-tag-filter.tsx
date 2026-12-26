import { ChevronDown, Tag } from 'lucide-react'
import { useState } from 'react'

import { Button } from './button.js'
import { Checkbox } from './checkbox.js'
import { Popover, PopoverContent, PopoverTrigger } from './popover.js'
import { cn } from './utils.js'

const tagCollator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

/** How a tag is written for people. Tags are shown as they are unless the app words one of them. */
export type FormatKitTag = (tag: string) => string

const asIs: FormatKitTag = (tag) => tag

export function collectSortedKitTags(items: ReadonlyArray<{ tags?: readonly string[] }>, formatTag: FormatKitTag = asIs): string[] {
  const unique = new Set<string>()
  for (const item of items) {
    for (const tag of item.tags ?? []) {
      unique.add(tag)
    }
  }
  return [...unique].sort((a, b) => tagCollator.compare(formatTag(a), formatTag(b)) || a.localeCompare(b))
}

export function matchesAnyKitTag(tags: readonly string[] | undefined, selectedTags: readonly string[]): boolean {
  if (selectedTags.length === 0) return true
  if (!tags || tags.length === 0) return false
  return selectedTags.some((selected) => tags.includes(selected))
}

export function toggleKitTag(current: readonly string[], tag: string): string[] {
  return current.includes(tag) ? current.filter((item) => item !== tag) : [...current, tag]
}

export type SkillKitTagFilterLabels = {
  /** The accessible name of the trigger. */
  filter: string
  all: string
  selected: (count: number) => string
  clear: string
}

const LABELS: SkillKitTagFilterLabels = {
  filter: 'Filter kits by tag',
  all: 'All tags',
  selected: (count) => `Tags (${count})`,
  clear: 'Clear tags',
}

export type SkillKitTagFilterProps = {
  availableTags: readonly string[]
  selectedTags: readonly string[]
  tagCounts: ReadonlyMap<string, number>
  onToggleTag: (tag: string) => void
  onClearTags: () => void
  dataTestId?: string
  className?: string
  formatTag?: FormatKitTag
  labels?: Partial<SkillKitTagFilterLabels>
}

/** A multi-select of tags in a popover, with how many items carry each. Renders nothing when there are no tags. */
export function SkillKitTagFilter({
  availableTags,
  selectedTags,
  tagCounts,
  onToggleTag,
  onClearTags,
  dataTestId = 'skill-kit-tag-filter',
  className,
  formatTag = asIs,
  labels,
}: SkillKitTagFilterProps) {
  const [open, setOpen] = useState(false)
  const text = { ...LABELS, ...labels }

  if (availableTags.length === 0) {
    return null
  }

  const triggerLabel = selectedTags.length === 0 ? text.all : selectedTags.length === 1 ? formatTag(selectedTags[0]!) : text.selected(selectedTags.length)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="sm"
          aria-label={text.filter}
          data-testid={dataTestId}
          className={cn('h-8 max-w-[14rem] justify-between gap-1.5 px-2.5 text-sm font-normal', selectedTags.length > 0 && 'border-primary/50 bg-primary/[0.06]', className)}
        >
          <span className="flex min-w-0 items-center gap-1.5">
            <Tag className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
            <span className="truncate">{triggerLabel}</span>
          </span>
          <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-60 gap-1.5 p-2" data-testid={`${dataTestId}-popover`}>
        <div className="max-h-60 space-y-0.5 overflow-y-auto">
          {availableTags.map((tag) => {
            const checked = selectedTags.includes(tag)
            const count = tagCounts.get(tag) ?? 0
            return (
              <label
                key={tag}
                className="flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-accent/60"
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={() => onToggleTag(tag)}
                  data-testid={`${dataTestId}-option-${tag}`}
                />
                <span className="min-w-0 flex-1 truncate">{formatTag(tag)}</span>
                <span className="tabular-nums text-xs text-muted-foreground">{count}</span>
              </label>
            )
          })}
        </div>
        {selectedTags.length > 0 ? (
          <div className="border-t border-border/60 pt-1.5">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-7 w-full justify-center text-xs"
              data-testid={`${dataTestId}-clear`}
              onClick={onClearTags}
            >
              {text.clear}
            </Button>
          </div>
        ) : null}
      </PopoverContent>
    </Popover>
  )
}
