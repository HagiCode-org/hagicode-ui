import { useEffect, useState } from 'react'
import { Sparkles } from 'lucide-react'
import { cn } from './utils.js'

/**
 * The phases of a commit run requested from elsewhere, read from real state, never timed: `repositories` (the list is
 * loading), `checking` (the status is being read), `launching` (handed over), `noChanges` (nothing to start) and
 * `failed` (waiting for a retry).
 */
export type SuperCommitRunStage = 'repositories' | 'checking' | 'launching' | 'noChanges' | 'failed'

const STAGE_PROGRESS: Record<SuperCommitRunStage, number> = {
  repositories: 1 / 3,
  checking: 2 / 3,
  launching: 1,
  noChanges: 1,
  failed: 2 / 3,
}

const LAUNCH_HOLD_MS = 260
const NO_CHANGES_HOLD_MS = 3600
const LEAVE_MS = 200

export interface SuperCommitRunStripLabels {
  repositories: string
  /** `name` is empty when the repository is not named. */
  checking: (name: string) => string
  launching: string
  noChanges: (name: string) => string
  failed: string
}

const DEFAULT_LABELS: SuperCommitRunStripLabels = {
  repositories: 'Loading repositories',
  checking: (name) => (name ? `Checking ${name}` : 'Checking the repository'),
  launching: 'Starting the commit',
  noChanges: (name) => (name ? `${name} has no changes` : 'No changes to commit'),
  failed: 'The repository could not be read',
}

export interface SuperCommitRunStripProps {
  stage: SuperCommitRunStage
  repositoryLabel?: string | null
  /** Called once the strip has folded away, so the host can stop rendering it for this request. */
  onDismissed: () => void
  labels?: Partial<SuperCommitRunStripLabels>
  testId?: string
}

/** A one-line strip that follows a commit run to its hand-over, then folds away. Needs `super-commit-run.css`. */
export function SuperCommitRunStrip({ stage, repositoryLabel, onDismissed, labels, testId = 'super-commit-run-strip' }: SuperCommitRunStripProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const [leaving, setLeaving] = useState(false)

  useEffect(() => {
    const holdMs = stage === 'launching' ? LAUNCH_HOLD_MS : stage === 'noChanges' ? NO_CHANGES_HOLD_MS : null
    if (holdMs === null) {
      setLeaving(false)
      return undefined
    }

    let dismissTimer: ReturnType<typeof setTimeout> | undefined
    const leaveTimer = setTimeout(() => {
      setLeaving(true)
      dismissTimer = setTimeout(onDismissed, LEAVE_MS)
    }, holdMs)

    return () => {
      clearTimeout(leaveTimer)
      if (dismissTimer) clearTimeout(dismissTimer)
    }
  }, [onDismissed, stage])

  const name = repositoryLabel ?? ''
  const label = stage === 'checking' || stage === 'noChanges' ? text[stage](name) : text[stage]
  const railTone = stage === 'failed' ? 'bg-destructive' : stage === 'noChanges' ? 'bg-muted-foreground' : 'bg-primary'
  const iconTone = stage === 'failed' ? 'text-destructive' : stage === 'noChanges' ? 'text-muted-foreground' : 'text-primary-text'

  return (
    <div className="super-commit-shell" data-leaving={leaving} data-testid={testId} data-stage={stage}>
      <div className="super-commit-shell-inner">
        <div className="super-commit-body">
          <div className="super-commit-strip flex items-center gap-2.5 rounded-lg border border-border/60 bg-card px-3 py-2" role="status" aria-live="polite">
            <Sparkles className={cn('h-4 w-4 shrink-0', iconTone)} aria-hidden="true" />
            <span key={stage} className="super-commit-label min-w-0 truncate text-sm text-foreground">
              {label}
            </span>
            <span className="super-commit-rail-track" aria-hidden="true" />
            <span className={cn('super-commit-rail', railTone)} style={{ ['--super-commit-progress' as string]: STAGE_PROGRESS[stage] }} aria-hidden="true" />
          </div>
        </div>
      </div>
    </div>
  )
}
