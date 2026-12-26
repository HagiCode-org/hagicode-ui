import { useId, useMemo, useRef, useState, type ComponentProps, type KeyboardEvent, type ReactNode } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './dialog.js'
import { groupsInOrder, type PaletteListEntry } from './palette/filter.js'
import { cn } from './utils.js'

export interface CommandPaletteLabels {
  title?: string
  description?: string
  /** Accessible name of the search field. */
  search?: string
  placeholder?: string
  /** Accessible name of the result list. */
  results?: string
  empty?: string
}

const LABELS: Required<CommandPaletteLabels> = {
  title: 'Command palette',
  description: 'Search and run a command.',
  search: 'Search commands',
  placeholder: 'Type a command…',
  results: 'Results',
  empty: 'Nothing matches. Try another word.',
}

export type CommandPaletteProps<E extends PaletteListEntry> = Omit<ComponentProps<typeof DialogContent>, 'children' | 'onOpenAutoFocus' | 'onCloseAutoFocus'> & {
  open: boolean
  onOpenChange: (open: boolean) => void
  /**
   * The entries for what is typed, in list order (see `filterPaletteEntries`). Keep it stable with `useCallback`, or
   * it runs again on every render while the palette is open.
   */
  getEntries: (query: string) => readonly E[]
  /** Runs the choice. The palette has asked to close by then. */
  onChoose: (entry: E) => void
  /** Heading of a group. */
  groupLabel: (group: string) => string
  /** Shown at the end of a row, such as the entry's shortcut keys. */
  renderHint?: (entry: E) => ReactNode
  labels?: CommandPaletteLabels
  /** Key hints under the list. */
  footer?: ReactNode
}

/**
 * A command palette in a dialog: a search field over a grouped list. Up and Down move the active entry, Enter or a
 * click chooses it and closes; Esc closes it and returns focus to where it was.
 */
export function CommandPalette<E extends PaletteListEntry>({
  open,
  onOpenChange,
  getEntries,
  onChoose,
  groupLabel,
  renderHint,
  labels,
  footer,
  className,
  ...contentProps
}: CommandPaletteProps<E>) {
  const text = { ...LABELS, ...labels }
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  // The element that had focus when the palette opened; Esc or a choice returns focus to it.
  const returnFocusRef = useRef<HTMLElement | null>(null)
  const listId = useId()

  const entries = useMemo(() => (open ? getEntries(query) : []), [open, query, getEntries])
  const active = entries.length > 0 ? Math.min(activeIndex, entries.length - 1) : -1

  const reset = () => {
    setQuery('')
    setActiveIndex(0)
  }

  const choose = (entry: E) => {
    // Closing from here skips the dialog's own close handler, so the query is cleared here too.
    reset()
    onOpenChange(false)
    onChoose(entry)
  }

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || event.keyCode === 229) {
      return
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex(entries.length === 0 ? 0 : Math.min((active < 0 ? 0 : active) + 1, entries.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex(Math.max((active < 0 ? 0 : active) - 1, 0))
    } else if (event.key === 'Enter') {
      event.preventDefault()
      const entry = entries[active]
      if (entry) {
        choose(entry)
      }
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          reset()
        }
        onOpenChange(next)
      }}
    >
      <DialogContent
        showCloseButton={false}
        className={cn('top-[20vh] max-w-xl translate-y-0 gap-0 p-0', className)}
        {...contentProps}
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          returnFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
          inputRef.current?.focus()
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault()
          const target = returnFocusRef.current
          returnFocusRef.current = null
          if (target?.isConnected) {
            target.focus()
          }
        }}
      >
        <DialogHeader className="sr-only">
          <DialogTitle>{text.title}</DialogTitle>
          <DialogDescription>{text.description}</DialogDescription>
        </DialogHeader>
        <div className="border-b px-3 py-2">
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={active >= 0 ? `${listId}-option-${active}` : undefined}
            aria-label={text.search}
            placeholder={text.placeholder}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setActiveIndex(0)
            }}
            onKeyDown={onInputKeyDown}
            className="w-full bg-transparent px-1 py-1.5 text-sm text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
        <div id={listId} role="listbox" aria-label={text.results} className="max-h-[50vh] overflow-y-auto p-1.5">
          {entries.length === 0 ? (
            <p className="px-2 py-3 text-sm text-muted-foreground">{text.empty}</p>
          ) : (
            groupsInOrder(entries).map((group) => (
              <div key={group} role="group" aria-label={groupLabel(group)} className="py-1">
                <div className="px-2 pb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground" aria-hidden="true">
                  {groupLabel(group)}
                </div>
                {entries.map((entry, index) => {
                  if (entry.group !== group) {
                    return null
                  }
                  const isActive = index === active
                  return (
                    <div
                      key={`${entry.group}:${entry.id}`}
                      id={`${listId}-option-${index}`}
                      role="option"
                      aria-selected={isActive}
                      data-active={isActive ? 'true' : 'false'}
                      onMouseMove={() => setActiveIndex(index)}
                      onClick={() => choose(entry)}
                      className={cn(
                        'flex cursor-pointer items-center justify-between gap-3 rounded-md px-2 py-1.5 text-sm text-foreground',
                        isActive && 'bg-accent text-accent-foreground',
                      )}
                    >
                      <div className="flex min-w-0 items-baseline gap-2">
                        <span className="min-w-0 truncate">{entry.label}</span>
                        {entry.detail ? <span className="min-w-0 shrink truncate text-xs text-muted-foreground">{entry.detail}</span> : null}
                      </div>
                      {renderHint?.(entry)}
                    </div>
                  )
                })}
              </div>
            ))
          )}
        </div>
        {footer ? <div className="flex flex-wrap items-center justify-between gap-2 border-t px-3 py-2 text-xs text-muted-foreground">{footer}</div> : null}
      </DialogContent>
    </Dialog>
  )
}
