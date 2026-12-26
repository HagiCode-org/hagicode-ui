import { Check, Users } from 'lucide-react'

import { Button } from './button.js'
import { Skeleton } from './skeleton.js'
import { TabsList, TabsTrigger } from './tabs.js'
import { cn } from './utils.js'

/** `unknown`: the source has not answered yet or failed, so it is not counted as pending. `optional`: a step with no state. */
export type WizardStepMarkerState = 'complete' | 'pending' | 'unknown' | 'optional'

export type WizardTab = {
  /** The tab value; also names the test id. */
  id: string
  title: string
  description?: string
  state: WizardStepMarkerState
  /** A second line under the title, such as "Optional". */
  note?: string
  /** The step was completed a moment ago; its marker plays the stamp once. */
  stamp?: boolean
  'data-tour'?: string
}

export type WizardTabListLabels = { title: string; progress: string; later: string; never: string; busyHint: string }

const LABELS: WizardTabListLabels = {
  title: 'Initialization wizard',
  progress: 'Required steps ready',
  later: 'Remind me later',
  never: 'Do not show again',
  busyHint: 'Finishing a change. You can close the wizard when it completes.',
}

export type WizardTabListProps = {
  tabs: readonly WizardTab[]
  activeTab: string
  /** One rail segment for each step that counts. */
  segments: ReadonlyArray<{ id: string; complete: boolean }>
  completedCount: number
  totalCount: number
  /** Present while the wizard may be put away: the two ways to do it. */
  dismissal?: { onSnooze: () => void; onDisableAutoOpen: () => void }
  busy?: boolean
  labels?: Partial<WizardTabListLabels>
}

/**
 * The step column of a wizard: its tabs with a state marker each, a segmented progress rail and the ways to dismiss it.
 * It goes inside a `Tabs` root. The stamp animation is in `wizard-motion.css`.
 */
export function WizardTabList({ tabs, activeTab, segments, completedCount, totalCount, dismissal, busy = false, labels }: WizardTabListProps) {
  const text = { ...LABELS, ...labels }

  return (
    <aside data-slot="wizard-tab-list-column" className="flex shrink-0 flex-col gap-3 border-border/70 bg-muted/30 p-3 w-[15rem] min-w-[15rem] border-b-0 border-r">
      <TabsList variant="default" aria-label={text.title} className="h-auto w-full justify-start gap-1 rounded-xl bg-transparent p-0 flex-col items-stretch overflow-visible">
        {tabs.map((tab, index) => {
          const active = activeTab === tab.id
          return (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              data-testid={`wizard-tab-${tab.id}`}
              data-tour={tab['data-tour']}
              title={tab.description}
              aria-current={active ? 'step' : undefined}
              className={cn(
                'h-auto min-h-0 shrink-0 justify-start gap-2.5 rounded-lg border border-transparent px-2.5 py-2 text-left min-w-0',
                'data-active:border-primary/50 data-active:bg-primary/10 data-active:text-foreground',
              )}
            >
              <StepMarker state={tab.state} stamp={tab.stamp === true} />
              <span className="min-w-0 flex-1 text-left">
                <span className="block truncate text-sm font-semibold leading-5">{tab.title}</span>
                {tab.note ? <span className="block text-[0.6875rem] leading-4 text-muted-foreground">{tab.note}</span> : null}
              </span>
              <span aria-hidden="true" className="font-mono text-xs tabular-nums text-muted-foreground">
                {index + 1}
              </span>
            </TabsTrigger>
          )
        })}
      </TabsList>

      <div
        role="progressbar"
        aria-label={text.progress}
        aria-valuemin={0}
        aria-valuemax={totalCount}
        aria-valuenow={completedCount}
        className="flex w-full gap-1"
      >
        {segments.map((segment) => (
          <div
            key={segment.id}
            aria-hidden="true"
            data-slot="wizard-rail-segment"
            data-complete={segment.complete ? 'true' : 'false'}
            className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-muted"
          >
            <div
              className={cn(
                'h-full origin-left rounded-full bg-primary transition-transform duration-500 ease-out motion-reduce:transition-none',
                segment.complete ? 'scale-x-100' : 'scale-x-0',
              )}
            />
          </div>
        ))}
      </div>

      {dismissal ? (
        <div data-slot="wizard-dismissal-actions" className="mt-auto flex flex-col gap-2">
          <div className="flex-col gap-1.5 flex">
            <Button type="button" variant="outline" size="sm" disabled={busy} onClick={dismissal.onSnooze}>
              {text.later}
            </Button>
            <Button type="button" variant="ghost" size="sm" disabled={busy} onClick={dismissal.onDisableAutoOpen}>
              {text.never}
            </Button>
          </div>
        </div>
      ) : null}

      {busy ? (
        <p role="status" className="text-xs leading-5 text-muted-foreground">
          {text.busyHint}
        </p>
      ) : null}
    </aside>
  )
}

/**
 * Status marker: a check for complete, a neutral empty ring for pending (never an alert),
 * a skeleton while the state is unknown, and an icon for an optional step.
 */
function StepMarker({ state, stamp }: { state: WizardStepMarkerState; stamp: boolean }) {
  if (state === 'optional') {
    return (
      <span aria-hidden="true" className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-border/70 text-muted-foreground">
        <Users className="h-3.5 w-3.5" />
      </span>
    )
  }

  if (state === 'unknown') {
    return <Skeleton data-slot="wizard-step-marker-unknown" className="h-6 w-6 shrink-0 rounded-full" />
  }

  if (state === 'complete') {
    return (
      <span
        data-slot="wizard-step-marker-complete"
        data-stamp={stamp ? 'true' : undefined}
        aria-hidden="true"
        className={cn('inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground', stamp && 'wz-stamp')}
      >
        <Check className="h-3.5 w-3.5" />
      </span>
    )
  }

  return <span data-slot="wizard-step-marker-pending" aria-hidden="true" className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 border-muted-foreground/50" />
}
