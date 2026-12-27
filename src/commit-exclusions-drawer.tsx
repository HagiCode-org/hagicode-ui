import { useId } from 'react'
import { EyeOff, X } from 'lucide-react'
import { Button } from './button.js'
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from './drawer.js'
import { ScrollArea } from './scroll-area.js'

export interface CommitExclusionItem {
  /** The repository's path, shown on the row and reported on a toggle. */
  path: string
  /** Names the row's test id. */
  name: string
  label: string
  isMain?: boolean
  excluded: boolean
  /** Excluded because the app excludes it unless told otherwise. */
  isDefaultExclusion?: boolean
}

export interface CommitExclusionsDrawerLabels {
  title: string
  description: string
  close: string
  done: string
  exclude: (name: string) => string
  main: string
  defaultBadge: string
}

const DEFAULT_LABELS: CommitExclusionsDrawerLabels = {
  title: 'Excluded repositories',
  description: 'Excluded repositories are left out of a commit.',
  close: 'Close',
  done: 'Done',
  exclude: (name) => `Exclude ${name}`,
  main: 'Main repository',
  defaultBadge: 'Default',
}

export interface CommitExclusionsDrawerProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  repositories: readonly CommitExclusionItem[]
  onToggle: (path: string, excluded: boolean) => void
  /** Lines under the title, such as where the choice is kept. */
  notes?: readonly string[]
  labels?: Partial<CommitExclusionsDrawerLabels>
  testIds?: { drawer?: string; togglePrefix?: string }
}

/** A right drawer that ticks which repositories to leave out. Reading and saving the choice stay in the app. */
export function CommitExclusionsDrawer({ open, onOpenChange, repositories, onToggle, notes = [], labels, testIds }: CommitExclusionsDrawerProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const idPrefix = useId()

  return (
    <Drawer open={open} onOpenChange={onOpenChange} direction="right" handleOnly>
      <DrawerContent className="flex h-full w-[50vw] !max-w-none flex-col gap-0 overflow-hidden p-0 data-[vaul-drawer-direction=right]:!w-[50vw]" data-testid={testIds?.drawer ?? 'commit-exclusions-drawer'}>
        <DrawerHeader className="gap-1 border-b">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <DrawerTitle>{text.title}</DrawerTitle>
              <DrawerDescription className="mt-1">{text.description}</DrawerDescription>
            </div>
            <DrawerClose asChild>
              <Button type="button" variant="ghost" size="icon" className="shrink-0" aria-label={text.close}>
                <X className="h-4 w-4" aria-hidden="true" />
              </Button>
            </DrawerClose>
          </div>
        </DrawerHeader>

        <div className="space-y-2 px-4 py-3 text-xs text-muted-foreground">
          {notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
        </div>

        <ScrollArea className="min-h-0 flex-1 px-4">
          <ul className="space-y-2 pb-4">
            {repositories.map((repository) => (
              <li key={repository.path}>
                <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-background/70 px-3 py-2.5">
                  <input
                    type="checkbox"
                    id={`${idPrefix}-${repository.path}`}
                    className="h-4 w-4 shrink-0 rounded border-border text-primary-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    checked={repository.excluded}
                    onChange={(event) => onToggle(repository.path, event.target.checked)}
                    aria-label={text.exclude(repository.label)}
                    data-testid={`${testIds?.togglePrefix ?? 'commit-exclusion-toggle-'}${repository.name}`}
                  />
                  <label htmlFor={`${idPrefix}-${repository.path}`} className="flex min-w-0 flex-1 items-center gap-2">
                    <span className="truncate text-sm font-medium text-foreground">{repository.label}</span>
                    {repository.isMain ? <span className="shrink-0 text-[0.6875rem] font-medium uppercase tracking-wide text-muted-foreground">{text.main}</span> : null}
                    {repository.isDefaultExclusion ? (
                      <span className="shrink-0 rounded-full border border-primary/25 bg-primary/5 px-2 py-0.5 text-[0.6875rem] font-medium leading-none text-primary-text">{text.defaultBadge}</span>
                    ) : null}
                    <span className="ml-auto shrink-0 truncate text-xs text-muted-foreground">{repository.path}</span>
                  </label>
                  {repository.excluded ? <EyeOff className="h-3.5 w-3.5 shrink-0 text-muted-foreground" aria-hidden="true" /> : null}
                </div>
              </li>
            ))}
          </ul>
        </ScrollArea>

        <DrawerFooter className="border-t">
          <DrawerClose asChild>
            <Button type="button" variant="secondary" className="w-full">
              {text.done}
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
