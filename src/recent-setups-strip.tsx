import { Check, Eye, History, Link2, Pencil } from 'lucide-react'
import { ShortcutKeys, type KeyToken, type ModifierKeyName } from './shortcut-keys.js'
import { cn } from './utils.js'

/**
 * Setups visible at once: the strip never grows beyond this many rows, and the rest scroll into view inside the list.
 */
export const RECENT_SETUP_VISIBLE_COUNT = 4

/**
 * Height of exactly four rows and their three gaps (gap-1.5 is 0.375rem). Full-size rows are 3.625rem, the height of
 * their two text lines and padding; compact rows are 2.25rem.
 */
const FOUR_ROWS_FULL_CLASS = 'max-h-[15.625rem]'
const FOUR_ROWS_COMPACT_CLASS = 'max-h-[10.125rem]'

/** One saved combination, already summarised by the app. */
export interface RecentSetupChip {
  id: string
  /** The names it covers; the project name stands in when empty */
  label: string
  /** How many names `label` leaves out */
  hiddenNameCount: number
  projectName: string
  /** Every part of the setup, for the tooltip */
  description: string
  writeCount: number
  readCount: number
  referenceCount: number
  /** Keycaps of the chord that applies it */
  shortcut?: readonly KeyToken[] | null
  /** The same chord in ARIA form */
  ariaKeyShortcuts?: string
}

export interface RecentSetupsStripProps {
  setups: readonly RecentSetupChip[]
  /** Id of the setup the current selection equals, so its chip reads as pressed. */
  activeSetupId: string | null
  /** More than one project among the chips (or none selected): each chip then names its project. */
  showProjectName: boolean
  disabled?: boolean
  /** Says that a setup was restored on its own */
  restoredText?: string | null
  /** One line per setup, for a column that shares its height with other controls. */
  compact?: boolean
  title?: string
  modifierLabels?: Partial<Record<ModifierKeyName, string>>
  /** Prefix of the `data-testid` values */
  testIdPrefix?: string
  onApply: (setupId: string) => void
}

/**
 * The recent target setups of a create form, one chip each. A chip applies its whole combination in one click.
 * The counts read the app's `--repo-access-write` and `--repo-access-read` colours.
 */
export function RecentSetupsStrip({ setups, activeSetupId, showProjectName, disabled = false, restoredText, compact = false, title = 'Recent setups', modifierLabels, testIdPrefix = 'saved', onApply }: RecentSetupsStripProps) {
  if (setups.length === 0 && !restoredText) {
    return null
  }
  const scrollable = setups.length > RECENT_SETUP_VISIBLE_COUNT

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-2" data-testid={`${testIdPrefix}-recent-setups`}>
      <div className="flex min-h-6 flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
        <h3 className="flex shrink-0 items-center gap-2 whitespace-nowrap text-base font-semibold text-foreground">
          <History className="size-4 text-primary-text" aria-hidden="true" />
          {title}
        </h3>
        {restoredText ? (
          <span role="status" className="order-last min-w-0 basis-full text-xs text-muted-foreground" data-testid={`${testIdPrefix}-setup-restored`}>
            {restoredText}
          </span>
        ) : null}
      </div>

      {/*
        One click applies the whole combination, so each setup is a large target that names its repositories and access.
        One column; past four setups the list scrolls at a height of four rows, and a list of four or fewer has no scroll area.
      */}
      <ul
        className={cn('grid grid-cols-[minmax(0,1fr)] gap-1.5', scrollable && cn('overflow-y-auto overscroll-contain', compact ? FOUR_ROWS_COMPACT_CLASS : FOUR_ROWS_FULL_CLASS))}
        aria-label={title}
        data-testid={`${testIdPrefix}-setup-list`}
        data-scrollable={scrollable ? 'true' : undefined}
      >
        {setups.map((setup) => {
          const isActive = setup.id === activeSetupId
          const shortcut = setup.shortcut
          const nameNode = (
            <span className="min-w-0 flex-1 truncate text-sm font-semibold">
              {setup.label || setup.projectName}
              {setup.hiddenNameCount > 0 ? <span className="ml-1.5 text-xs font-medium text-muted-foreground">+{setup.hiddenNameCount}</span> : null}
            </span>
          )
          const indicatorNode = isActive ? (
            <Check className="size-4 shrink-0 text-primary-text" aria-hidden="true" />
          ) : compact || !shortcut ? null : (
            <ShortcutKeys tokens={shortcut} modifierLabels={modifierLabels} className="shrink-0 text-[0.6875rem] leading-4 text-muted-foreground" />
          )
          const countsNode = (
            <span className="flex min-w-0 shrink-0 items-center gap-3 text-xs text-muted-foreground">
              {showProjectName && !compact ? <span className="min-w-0 truncate font-medium">{setup.projectName}</span> : null}
              {setup.writeCount > 0 ? (
                <span className="inline-flex shrink-0 items-center gap-1">
                  <Pencil className="size-3 text-[var(--repo-access-write)]" aria-hidden="true" />
                  {setup.writeCount}
                </span>
              ) : null}
              {setup.readCount > 0 ? (
                <span className="inline-flex shrink-0 items-center gap-1">
                  <Eye className="size-3 text-[var(--repo-access-read)]" aria-hidden="true" />
                  {setup.readCount}
                </span>
              ) : null}
              {setup.referenceCount > 0 ? (
                <span className="inline-flex shrink-0 items-center gap-1">
                  <Link2 className="size-3" aria-hidden="true" />
                  {setup.referenceCount}
                </span>
              ) : null}
            </span>
          )
          return (
            <li key={setup.id} className="min-w-0">
              <button
                type="button"
                disabled={disabled}
                aria-pressed={isActive}
                aria-keyshortcuts={setup.ariaKeyShortcuts}
                title={setup.description}
                data-testid={`${testIdPrefix}-setup-chip`}
                data-setup-id={setup.id}
                // Focus moves the row into view when it sits below the fold, so the keyboard reaches every setup.
                onFocus={(event) => event.currentTarget.scrollIntoView({ block: 'nearest' })}
                onClick={() => onApply(setup.id)}
                className={cn(
                  'w-full min-w-0 rounded-xl border px-3 text-left outline-none transition-colors',
                  compact ? 'flex h-9 items-center gap-2.5' : 'grid h-14.5 gap-1 py-2',
                  'focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
                  isActive ? 'border-primary bg-primary/10 text-foreground ring-1 ring-inset ring-primary' : 'border-border bg-background text-foreground hover:border-primary/60 hover:bg-primary/5',
                )}
              >
                {compact ? (
                  <>
                    {nameNode}
                    {countsNode}
                    {indicatorNode}
                  </>
                ) : (
                  <>
                    <span className="flex min-w-0 items-center gap-2">
                      {nameNode}
                      {indicatorNode}
                    </span>
                    {countsNode}
                  </>
                )}
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
