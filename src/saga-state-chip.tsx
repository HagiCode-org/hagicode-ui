import { CalendarClock, CircleCheckBig, CircleHelp, Pause, PencilLine, Play, type LucideIcon } from 'lucide-react'
import { cn } from './utils.js'

/** The recorded state of a Saga. The app maps anything it does not know to `unknown`. */
export type SagaStateKey = 'draft' | 'planned' | 'running' | 'paused' | 'done' | 'unknown'

const STATE_ICON: Record<SagaStateKey, LucideIcon> = {
  draft: PencilLine,
  planned: CalendarClock,
  running: Play,
  paused: Pause,
  done: CircleCheckBig,
  unknown: CircleHelp,
}

export const sagaStateLabels: Record<SagaStateKey, string> = {
  draft: 'Draft',
  planned: 'Planned',
  running: 'Running',
  paused: 'Paused',
  done: 'Done',
  unknown: 'Unknown state',
}

export interface SagaStateChipProps {
  state: SagaStateKey
  label?: string
}

/** The recorded state as text with an icon. Colour only reinforces it: the words carry the meaning. */
export function SagaStateChip({ state, label = sagaStateLabels[state] }: SagaStateChipProps) {
  const Icon = STATE_ICON[state]
  return (
    <span
      data-saga-state={state}
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full border px-2 text-[0.6875rem] font-medium leading-4',
        'h-5',
        state === 'running' ? 'border-primary/50 text-foreground' : 'border-border text-muted-foreground',
      )}
    >
      <Icon className="h-3 w-3" aria-hidden="true" />
      {label}
    </span>
  )
}
