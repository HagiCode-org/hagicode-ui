import { AlertTriangle, Check } from 'lucide-react'
import { useEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'

import { cn } from './utils.js'

/**
 * Rows per line of the list. The grid class in the render and the arrow-key model both use this
 * value, so the layout and the keyboard movement cannot drift apart. Keep `grid-cols-2` in step.
 */
const COLUMNS = 2

/**
 * Index of the row that ArrowUp/ArrowDown/ArrowLeft/ArrowRight/Home/End should move focus to, or
 * `null` for keys this list does not handle. Movement never wraps; at an edge the index is returned
 * unchanged so focus stays on the current row.
 */
function resolveTargetIndex(key: string, index: number, count: number): number | null {
  const lastIndex = count - 1
  const lastRow = Math.floor(lastIndex / COLUMNS)
  const row = Math.floor(index / COLUMNS)

  switch (key) {
    case 'ArrowRight':
      return Math.min(index + 1, lastIndex)
    case 'ArrowLeft':
      return Math.max(index - 1, 0)
    case 'ArrowDown':
      if (index + COLUMNS <= lastIndex) {
        return index + COLUMNS
      }
      // An odd-sized list has a single cell in its last row. Clamp to it from the row above.
      return row < lastRow ? lastIndex : index
    case 'ArrowUp':
      return index - COLUMNS >= 0 ? index - COLUMNS : index
    case 'Home':
      return 0
    case 'End':
      return lastIndex
    default:
      return null
  }
}

export type LanguageOption<Code extends string = string> = { code: Code; nativeLabel: string }

export type LanguageListProps<Code extends string> = {
  options: ReadonlyArray<LanguageOption<Code>>
  value: Code
  onValueChange: (code: Code) => void
  /**
   * `listbox`: a single-select list with the codes shown, one Tab stop and arrow keys, for a setup step.
   * `buttons`: a plain set of buttons with the pick marked, for a dialog that confirms afterwards.
   */
  variant?: 'listbox' | 'buttons'
  /** Disables every button of the `buttons` variant. */
  disabled?: boolean
  /** Moves focus to the selected row of the `listbox` variant, e.g. when its tab becomes visible. */
  autoFocus?: boolean
  /** The name of the `listbox` variant. */
  'aria-label'?: string
}

/**
 * Languages in two equal columns, filled left to right and then top to bottom, each named in itself.
 *
 * In the `listbox` variant arrow keys move focus only; selection changes on Enter or Space (the button's own click
 * path), so holding an arrow key never fires a language change per row. The selected row is the single Tab stop.
 */
export function LanguageList<Code extends string>({ options, value, onValueChange, variant = 'listbox', disabled, autoFocus = false, 'aria-label': ariaLabel }: LanguageListProps<Code>) {
  const listRef = useRef<HTMLDivElement | null>(null)
  const rowRefs = useRef<Array<HTMLButtonElement | null>>([])
  const listbox = variant === 'listbox'

  const selectedIndex = options.findIndex((option) => option.code === value)
  // Falls back to the first row so the list always has one Tab stop, even for an unknown value.
  const tabStopIndex = Math.max(selectedIndex, 0)

  useEffect(() => {
    if (autoFocus) {
      listRef.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus()
    }
  }, [autoFocus])

  if (!listbox) {
    return (
      <div data-slot="language-list" className="grid grid-cols-2 gap-2">
        {options.map((option) => {
          const isSelected = option.code === value
          return (
            <button
              key={option.code}
              type="button"
              data-testid="language-option"
              onClick={() => onValueChange(option.code)}
              disabled={disabled}
              className={[
                'relative flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors',
                'hover:bg-accent hover:text-accent-foreground',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                'disabled:pointer-events-none disabled:opacity-50',
                isSelected ? 'border-primary bg-primary/5 text-foreground' : 'border-border text-muted-foreground',
              ].join(' ')}
            >
              <span className="flex-1 truncate font-medium">{option.nativeLabel}</span>
              {isSelected && <Check className="h-4 w-4 shrink-0 text-primary-text" />}
            </button>
          )
        })}
      </div>
    )
  }

  const handleRowKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const target = resolveTargetIndex(event.key, index, options.length)
    if (target === null) {
      return
    }

    event.preventDefault()
    if (target !== index) {
      rowRefs.current[target]?.focus()
    }
  }

  return (
    <div
      ref={listRef}
      role="listbox"
      aria-label={ariaLabel}
      data-slot="wizard-language-list"
      // Two equal columns; keep in step with COLUMNS above.
      className="grid grid-cols-2 gap-2"
    >
      {options.map((option, index) => {
        const selected = index === selectedIndex

        return (
          <button
            key={option.code}
            ref={(node) => {
              rowRefs.current[index] = node
            }}
            type="button"
            role="option"
            aria-selected={selected}
            tabIndex={index === tabStopIndex ? 0 : -1}
            data-testid={`wizard-language-option-${option.code}`}
            data-selected={selected ? 'true' : 'false'}
            lang={option.code}
            onClick={() => onValueChange(option.code)}
            onKeyDown={(event) => handleRowKeyDown(event, index)}
            className={cn(
              'flex min-w-0 items-center gap-2 rounded-xl border px-3 py-2 text-left transition-[border-color,background-color,box-shadow] duration-200',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
              selected ? 'border-primary/45 bg-primary/10 text-foreground' : 'border-border/70 bg-background/85 text-foreground hover:border-primary/25 hover:bg-muted/40',
            )}
          >
            <span className="flex min-w-0 flex-1 flex-row items-center justify-between gap-3">
              <span className="block w-full min-w-0 truncate text-sm font-medium">{option.nativeLabel}</span>
              <span className="shrink-0 font-mono text-xs text-muted-foreground">{option.code}</span>
            </span>
            {/* Fixed-width slot keeps the labels aligned whether or not the row is selected. */}
            <span aria-hidden="true" className="flex h-4 w-4 shrink-0 items-center justify-center text-primary-text">
              {selected ? <Check className="h-4 w-4" /> : null}
            </span>
          </button>
        )
      })}
    </div>
  )
}

/** A language that did not load: the app words what failed and what is still shown. */
export function LanguageLoadFailure({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="flex items-start gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm leading-5 text-muted-foreground">
      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
      <span>{children}</span>
    </div>
  )
}
