import { useEffect, useState } from 'react'
import { Button } from './button.js'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './dialog.js'
import { InlineHelpTooltip } from './inline-help-tooltip.js'
import { Input } from './input.js'
import { LUCIDE_REPOSITORY_ICON_CATEGORIES, LUCIDE_REPOSITORY_ICONS, findLucideRepositoryIcon, type LucideRepositoryIconCategory } from './lucide-repository-icons.js'
import { cn } from './utils.js'

export interface LucideIconPickerDialogLabels {
  title: string
  helpLabel: string
  help: string
  search: string
  /** Accessible name of the category toggles. */
  categories: string
  category: Record<LucideRepositoryIconCategory | 'all', string>
  empty: string
  /** Marks the default icon in its name. */
  default: string
  cancel: string
  confirm: string
  close: string
}

export const lucideIconPickerDialogLabels: LucideIconPickerDialogLabels = {
  title: 'Choose an icon',
  helpLabel: 'About repository icons',
  help: 'Search by name or keyword, or browse by category.',
  search: 'Search icons',
  categories: 'Icon categories',
  category: { all: 'All', code: 'Code', data: 'Data', docs: 'Docs', 'web-cloud': 'Web & cloud', tools: 'Tools', product: 'Product' },
  empty: 'No icons match',
  default: 'default',
  cancel: 'Cancel',
  confirm: 'Confirm',
  close: 'Close',
}

export interface LucideIconPickerDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The icon in use now. The picker opens on it, in the category that contains it. */
  currentName?: string | null
  /** The icon used when none is chosen, marked as the default. */
  defaultName: string
  /** Called with the catalog name the user confirmed. */
  onConfirm: (name: string) => void
  /** The colour each icon is drawn in. */
  colorFor?: (name: string) => string
  labels?: LucideIconPickerDialogLabels
}

type CategoryFilter = LucideRepositoryIconCategory | 'all'

/** Matching ignores case, whitespace and hyphens, so `git branch`, `git-branch` and `GitBranch` find the same icon. */
const normalizeForSearch = (value: string) => value.toLowerCase().replace(/[\s-]+/g, '')

/**
 * Picks one Lucide icon from the repository catalog. Icons are grouped by category and searched by name or keyword. Every
 * control is a button, a search field or a category toggle, so the dialog works from the keyboard alone. Confirm stays
 * disabled until the user picks an icon.
 */
export function LucideIconPickerDialog({ open, onOpenChange, currentName, defaultName, onConfirm, colorFor, labels = lucideIconPickerDialogLabels }: LucideIconPickerDialogProps) {
  const [category, setCategory] = useState<CategoryFilter>('all')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string | null>(null)

  // Each time the dialog opens, show the category of the current icon with that icon selected.
  useEffect(() => {
    if (!open) {
      return
    }
    const current = currentName ? findLucideRepositoryIcon(currentName) : undefined
    setCategory(current?.category ?? 'all')
    setQuery('')
    setSelected(current?.name ?? null)
  }, [open, currentName])

  const normalizedQuery = normalizeForSearch(query.trim())
  // A search looks across every category, so a match is never hidden by the category toggle.
  const visibleIcons = LUCIDE_REPOSITORY_ICONS.filter((entry) => {
    if (normalizedQuery.length > 0) {
      return normalizeForSearch(entry.name).includes(normalizedQuery) || entry.keywords.some((keyword) => normalizeForSearch(keyword).includes(normalizedQuery))
    }
    return category === 'all' || entry.category === category
  })

  const confirm = () => {
    if (!selected) {
      return
    }
    onConfirm(selected)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-xl"
        closeLabel={labels.close}
        // Start on the search field, not the help trigger, so the help tooltip does not open on its own.
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          const content = event.currentTarget as HTMLElement
          content.querySelector<HTMLInputElement>('input[type="search"]')?.focus()
        }}
      >
        <DialogHeader>
          <div className="flex items-center gap-1.5">
            <DialogTitle>{labels.title}</DialogTitle>
            <InlineHelpTooltip label={labels.helpLabel} content={labels.help} />
          </div>
          <DialogDescription className="sr-only">{labels.help}</DialogDescription>
        </DialogHeader>

        <Input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={labels.search} aria-label={labels.search} />

        <div className="flex flex-wrap gap-2" role="group" aria-label={labels.categories}>
          {(['all', ...LUCIDE_REPOSITORY_ICON_CATEGORIES] as const).map((value) => (
            <Button
              key={value}
              type="button"
              size="sm"
              variant={category === value ? 'secondary' : 'ghost'}
              aria-pressed={category === value}
              onClick={() => {
                setCategory(value)
                setQuery('')
              }}
            >
              {labels.category[value]}
            </Button>
          ))}
        </div>

        {visibleIcons.length === 0 ? (
          <p role="status" className="text-center text-sm text-muted-foreground py-4">
            {labels.empty}
          </p>
        ) : (
          <div className="grid max-h-64 gap-2 overflow-y-auto min-w-0 grid-cols-6">
            {visibleIcons.map((entry) => {
              const Icon = entry.component
              const isSelected = selected === entry.name
              const isDefault = entry.name === defaultName
              const label = isDefault ? `${entry.name} (${labels.default})` : entry.name
              return (
                <button
                  key={entry.name}
                  type="button"
                  title={label}
                  aria-label={label}
                  aria-pressed={isSelected}
                  onClick={() => setSelected(entry.name)}
                  className={cn(
                    'flex size-10 items-center justify-center rounded-lg bg-background text-foreground hover:bg-muted',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                    isSelected ? 'border-2 border-foreground' : 'border border-border',
                    isDefault && !isSelected && 'border-dashed',
                  )}
                >
                  <Icon size={20} aria-hidden="true" style={colorFor ? { color: colorFor(entry.name) } : undefined} />
                </button>
              )
            })}
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
            {labels.cancel}
          </Button>
          <Button type="button" onClick={confirm} disabled={!selected}>
            {labels.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
