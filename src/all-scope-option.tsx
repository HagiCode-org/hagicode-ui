import { useLayoutEffect, useRef } from 'react'
import { Check, Eye, Layers, Pencil } from 'lucide-react'
import { Button } from './button.js'
import { captureFlightOrigins, playFlight, type FlightOrigins } from './scope-flight.js'
import { ScopeGalaxy, type AllScopeItem } from './scope-galaxy.js'
import type { RepositoryAccess } from './repository-scope.js'
import { cn } from './utils.js'

export type { AllScopeItem } from './scope-galaxy.js'

export type AllScopeAccess = RepositoryAccess

export interface AllScopeOptionProps {
  /** The access of the active All scope, or null when the list holds an explicit selection. */
  access: AllScopeAccess | null
  /** Called with the permission when it is chosen, and with null when the active permission is chosen again. */
  onChange: (access: AllScopeAccess | null) => void
  title?: string
  description?: string
  activeHint?: string
  groupLabel?: string
  editLabel?: string
  readLabel?: string
  /** What the scope covers, shown while it is active. The owner hides its list then. */
  items: readonly AllScopeItem[]
  /** The line under the galaxy that says how much is covered. */
  coveredLabel?: string
  /** Names of the button that stops and restarts the galaxy. */
  pauseLabel?: string
  playLabel?: string
  disabled?: boolean
  /** Prefix of the test ids: `<prefix>-option`, `<prefix>-edit`, `<prefix>-read` and `<prefix>-covered`. */
  testIdPrefix?: string
  className?: string
}

/**
 * The "All" option at the top of a scope list: one row with an Edit and a Read button. It is shared by the repository list
 * (project root and everything under it) and the Other projects list (every other project and everything under it). Choosing
 * the active permission again clears it; the owner empties its explicit list when a permission is chosen.
 *
 * While a permission is active the row grows into an overview card that takes all the height the list had: the icons fly in
 * and turn there as a slow galaxy, and fly back to their rows when the scope is cleared. The owner keeps this component as a sibling of its list, under one parent, so both ends of
 * the flight are found there. Needs `all-scope.css`.
 */
export function AllScopeOption({
  access,
  onChange,
  title = 'All',
  description = 'Everything under this scope',
  activeHint = 'Everything is included. Choose the active permission again to pick one by one.',
  groupLabel = 'Permission for everything',
  editLabel = 'Edit',
  readLabel = 'Read',
  items,
  coveredLabel = `${items.length} included`,
  pauseLabel,
  playLabel,
  disabled = false,
  testIdPrefix = 'all-scope',
  className,
}: AllScopeOptionProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const originsRef = useRef<FlightOrigins | null>(null)
  const active = access !== null

  const choose = (next: AllScopeAccess) => {
    // Switching between Edit and Read keeps the card; only opening and closing it moves the icons.
    const togglesCard = access === null || access === next
    const list = rootRef.current?.parentElement
    originsRef.current = togglesCard && list ? captureFlightOrigins(list) : null
    onChange(access === next ? null : next)
  }

  useLayoutEffect(() => {
    const origins = originsRef.current
    const list = rootRef.current?.parentElement
    originsRef.current = null
    if (origins && list) {
      playFlight(list, origins)
    }
  }, [active])

  const accessLabel = access === 'write' ? editLabel : readLabel

  const zoneButton = (side: AllScopeAccess, label: string, testId: string) => {
    const pressed = access === side
    const Icon = side === 'write' ? Pencil : Eye
    return (
      <Button
        type="button"
        size="sm"
        variant={active ? 'ghost' : 'outline'}
        className={cn(
          'h-7 gap-1 px-2 text-xs',
          // On the filled header the buttons invert: the chosen one is a solid chip, the other an outline in the text color.
          active && (pressed ? 'bg-card text-foreground hover:bg-card hover:text-foreground' : 'border border-current text-current hover:bg-card/20 hover:text-current'),
        )}
        aria-pressed={pressed}
        disabled={disabled}
        onClick={() => choose(side)}
        data-testid={testId}
      >
        <Icon className="h-3 w-3" aria-hidden="true" />
        {label}
      </Button>
    )
  }

  return (
    <div
      ref={rootRef}
      data-testid={`${testIdPrefix}-option`}
      data-active={active ? 'true' : 'false'}
      data-access={access ?? undefined}
      className={cn('all-scope rounded-lg', active ? 'flex flex-1 flex-col' : 'shrink-0 border border-border/70 bg-background/50', className)}
    >
      <div className={cn('all-scope__header flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 px-3', active ? 'py-2.5' : 'py-2')}>
        <div className="flex min-w-0 flex-1 basis-48 items-center gap-2">
          <span className="all-scope__mark shrink-0" data-active={active ? 'true' : 'false'} aria-hidden="true">
            {active ? <Check className="h-4 w-4" strokeWidth={3} /> : <Layers className="h-4 w-4 text-muted-foreground" />}
          </span>
          <div className="min-w-0">
            <div className={cn(active ? 'text-base font-semibold' : 'text-sm font-medium text-foreground')}>{active ? `${title} · ${accessLabel}` : title}</div>
            <div className={cn('text-xs', !active && 'text-muted-foreground')}>{active ? activeHint : description}</div>
          </div>
        </div>
        <div role="group" aria-label={groupLabel} className="flex shrink-0 items-center gap-1">
          {zoneButton('write', editLabel, `${testIdPrefix}-edit`)}
          {zoneButton('read', readLabel, `${testIdPrefix}-read`)}
        </div>
      </div>

      {active ? (
        <div className="flex flex-1 flex-col" data-testid={`${testIdPrefix}-covered`}>
          <ScopeGalaxy items={items} coveredLabel={coveredLabel} pauseLabel={pauseLabel} playLabel={playLabel} />
        </div>
      ) : null}
    </div>
  )
}
