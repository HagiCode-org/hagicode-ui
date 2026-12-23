import React from 'react'
import { cn } from './utils.js'
import { useViewStandby, type ViewStandbyPhase } from './use-view-standby.js'

interface ViewStandbyProps {
  /** The localized loading text. It stays the accessible name of the status. */
  label: string
  phase?: ViewStandbyPhase
  /** A smaller stage for panels, tabs and drawer bodies: narrower rails and a tighter gap. */
  compact?: boolean
  /** Keeps a test id the replaced loading text carried. Defaults to `view-standby`. */
  testId?: string
  className?: string
}

/**
 * The stage a view's loading text stands on until its data arrives.
 * Three tone rails charge in order (command blue, primary, signal gold); the label settles in behind them. When the load ends the rails
 * retract and the label lifts away (see `useViewStandby`), then the view runs its own power-on.
 */
export const ViewStandby = React.memo<ViewStandbyProps>(({ label, phase = 'loading', compact = false, testId, className }) => (
  <div
    className={cn('view-standby flex items-center justify-center text-muted-foreground', className)}
    data-phase={phase}
    data-size={compact ? 'compact' : undefined}
    data-testid={testId ?? 'view-standby'}
    role="status"
    aria-live="polite"
    aria-hidden={phase === 'leaving' ? true : undefined}
  >
    <div className="view-standby__stack">
      <span className="view-standby__rails" aria-hidden="true">
        <i data-tone="proposal" />
        <i data-tone="execution" />
        <i data-tone="archive" />
      </span>
      <p className="view-standby__label text-sm">{label}</p>
    </div>
  </div>
))

ViewStandby.displayName = 'ViewStandby'

interface ViewStandbyGateProps extends Omit<ViewStandbyProps, 'phase'> {
  loading: boolean | undefined
  /**
   * What the loaded view renders. It is a function so it only runs once the standby has left,
   * which lets it read data that does not exist while loading.
   */
  children: () => React.ReactNode
}

/**
 * `loading ? <text/> : <content/>` with the standby's entrance and exit.
 * Use it where the loading text and the loaded content sit in the same place; where a view has an early
 * `return`, call `useViewStandby` in the view instead.
 */
export function ViewStandbyGate({ loading, children, ...stage }: ViewStandbyGateProps) {
  const standby = useViewStandby(loading)

  if (standby.holding) {
    return <ViewStandby {...stage} phase={standby.phase} />
  }

  return <>{children()}</>
}
