import { Pause, Play, RotateCcw, type LucideIcon } from 'lucide-react'
import { Button } from './button.js'
import { LayoutOptionPreview, type LayoutPreviewVariant } from './layout-preview.js'
import { useStoryboardPlayback } from './use-storyboard-playback.js'
import { cn } from './utils.js'

const ICON_CLASS_NAME = 'flex size-8 shrink-0 items-center justify-center rounded-lg border [border-color:var(--layout-option-icon-border)] [background:var(--layout-option-icon-surface)]'
const BADGE_CLASS_NAME =
  'inline-flex shrink-0 rounded-full border px-2 py-0.5 text-[0.6875rem] font-semibold tracking-[0.02em] [border-color:var(--layout-option-badge-border)] [background:var(--layout-option-badge-surface)] [color:var(--layout-option-badge-foreground)]'

/** What the stage says about one view. */
export interface LayoutStageOption {
  preview: LayoutPreviewVariant
  label: string
  badge: string
  description: string
  bestFor: string
  tradeoff: string
  icon: LucideIcon
  active: boolean
  /** The wording of each storyboard step; `LAYOUT_STORYBOARD[preview]` holds the English. */
  steps: readonly string[]
}

export interface LayoutStageLabels {
  play: string
  pause: string
  replay: string
  current: string
  interface: string
  motion: string
  bestFor: string
  youSee: string
  tradeoff: string
}

const DEFAULT_LABELS: LayoutStageLabels = {
  play: 'Play',
  pause: 'Pause',
  replay: 'Replay',
  current: 'Current',
  interface: 'Expected interface',
  motion: 'Expected motion',
  bestFor: 'Best for',
  youSee: "You'll see",
  tradeoff: 'Trade-off',
}

export interface LayoutStoryboardStageProps {
  option: LayoutStageOption
  /** How long the empty frame is held before step 1. */
  startHoldMs: number
  labels?: Partial<LayoutStageLabels>
  testIdPrefix?: string
}

/**
 * One view as it is expected to look and move: the whole screen after the switch, built up on a storyboard clock, beside
 * the named steps, which a person can pause, replay or jump to. Mount it once per view (key it), so each view starts from
 * the empty frame. Needs `layout-switcher.css` and the tone variables of `createLayoutToneStyle` on an ancestor.
 */
export function LayoutStoryboardStage({ option, startHoldMs, labels, testIdPrefix = 'layout-switcher' }: LayoutStoryboardStageProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const { steps } = option
  const { step, playing, direction, togglePlay, goTo } = useStoryboardPlayback(steps.length, startHoldMs)
  const OptionIcon = option.icon
  const finished = !playing && step >= steps.length
  const PlayIcon = playing ? Pause : finished ? RotateCcw : Play

  return (
    <div className="lo-info flex min-w-0 flex-col gap-3" data-testid={`${testIdPrefix}-storyboard`} data-step={step} data-focused="true">
      <div className="flex min-w-0 items-center gap-2.5">
        <span aria-hidden="true" className={ICON_CLASS_NAME}>
          <OptionIcon className="h-4 w-4" style={{ color: 'var(--layout-option-icon-foreground)' }} />
        </span>
        <h3 className="min-w-0 truncate text-sm font-semibold leading-snug text-foreground">{option.label}</h3>
        <span className={BADGE_CLASS_NAME}>{option.badge}</span>
        {option.active && <span className="ml-auto shrink-0 text-[0.6875rem] font-medium text-muted-foreground">{text.current}</span>}
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_15rem] items-start gap-4">
        <div className="min-w-0 space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">{text.interface}</p>
          <div className="lo-stage-frame">
            <LayoutOptionPreview variant={option.preview} step={step} direction={direction} />
          </div>
        </div>

        <div className="min-w-0 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground">{text.motion}</p>
            <Button type="button" variant="ghost" size="sm" className="h-7 gap-1.5 px-2 text-xs" onClick={togglePlay} data-testid={`${testIdPrefix}-storyboard-play`}>
              <PlayIcon className="h-3.5 w-3.5" aria-hidden="true" />
              {playing ? text.pause : finished ? text.replay : text.play}
            </Button>
          </div>
          <ol className="space-y-1">
            {steps.map((wording, index) => {
              const number = index + 1
              const state = number < step ? 'done' : number === step ? 'current' : 'todo'
              return (
                <li key={index}>
                  <button
                    type="button"
                    className="lo-step flex w-full cursor-pointer items-start gap-2 rounded-lg px-2 py-1.5 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
                    data-state={state}
                    aria-current={state === 'current' ? 'step' : undefined}
                    onClick={() => goTo(number)}
                  >
                    <span className="lo-step-num" aria-hidden="true">
                      {number}
                    </span>
                    <span className={cn('min-w-0 text-xs leading-snug', state === 'todo' ? 'text-muted-foreground' : 'text-foreground')}>{wording}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      </div>

      <dl className="grid grid-cols-[max-content_minmax(0,1fr)] gap-x-3 gap-y-1.5 text-xs leading-relaxed">
        <dt className="font-medium text-muted-foreground">{text.bestFor}</dt>
        <dd className="text-foreground">{option.bestFor}</dd>
        <dt className="font-medium text-muted-foreground">{text.youSee}</dt>
        <dd className="text-foreground">{option.description}</dd>
        <dt className="font-medium text-muted-foreground">{text.tradeoff}</dt>
        <dd className="text-foreground">{option.tradeoff}</dd>
      </dl>
    </div>
  )
}
