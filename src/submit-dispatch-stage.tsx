import { useEffect, useState, type CSSProperties, type ReactNode } from 'react'
import { Check } from 'lucide-react'
import { DISPATCH_NOTCH_COUNT, formatDispatchElapsed, resolveChargedNotches, resolvePatienceLevel, type DispatchPhase } from './dispatch-stage-model.js'
import { cn } from './utils.js'

const ELAPSED_TICK_MS = 500

const PATIENCE_MESSAGES = [
  'Still working. Larger requests take a little longer.',
  'Taking longer than usual. Your form stays as it is if this fails.',
  'Still waiting on the server. You can keep waiting here; nothing you typed is lost.',
] as const

/** Milliseconds since this stage mounted. The stage mounts when a submit starts and unmounts when it ends. */
function useDispatchElapsed(): number {
  const [elapsedMs, setElapsedMs] = useState(0)
  useEffect(() => {
    const startedAt = performance.now()
    const timer = window.setInterval(() => {
      setElapsedMs(performance.now() - startedAt)
    }, ELAPSED_TICK_MS)
    return () => window.clearInterval(timer)
  }, [])
  return elapsedMs
}

export interface SubmitDispatchStageProps {
  /** What is being sent: the title the user typed. The stage shows it so the wait names the work. */
  subject?: string | null
  /** Where it is going, shown beside the subject. */
  destination?: string | null
  /** The action in flight, as the footer button names it. */
  title: string
  /** The steps the client can observe, in order. See `buildDispatchPhases`. */
  phases: DispatchPhase[]
  /** The centre of the ring: an avatar or a glyph. */
  emblem: ReactNode
  /** What the wait says as it grows longer: after 8, 20 and 45 seconds. */
  patienceMessages?: readonly [string, string, string]
  testId?: string
  className?: string
}

/**
 * The wait while something is submitted (`submit-dispatch-stage.css`).
 *
 * It covers the surface it is mounted in (that element must be `relative`). It holds no focusable element.
 */
export function SubmitDispatchStage({ subject, destination, title, phases, emblem, patienceMessages = PATIENCE_MESSAGES, testId = 'submit-dispatch-stage', className }: SubmitDispatchStageProps) {
  const elapsedMs = useDispatchElapsed()
  const lit = resolveChargedNotches(elapsedMs)
  const patience = resolvePatienceLevel(elapsedMs)
  const patienceText = patience === 0 ? '' : patienceMessages[patience - 1]
  const subjectLine = [subject?.trim(), destination?.trim()].filter(Boolean).join(' · ')

  return (
    <div className={cn('dispatch-stage', className)} data-testid={testId} data-patience={patience}>
      <div className="dispatch-stage__card" role="status" aria-live="polite">
        <div className="dispatch-stage__emblem" aria-hidden="true">
          <div className="dispatch-stage__notches" data-testid={`${testId}-notches`} data-lit={lit}>
            {Array.from({ length: DISPATCH_NOTCH_COUNT }, (_, index) => (
              <span key={index} className="dispatch-stage__notch" style={{ '--dispatch-angle': `${(360 / DISPATCH_NOTCH_COUNT) * index}deg` } as CSSProperties}>
                <span className="dispatch-stage__notch-bar" data-lit={index < lit ? '' : undefined} />
              </span>
            ))}
          </div>
          <svg className="dispatch-stage__arc" viewBox="0 0 104 104" focusable="false">
            <circle cx="52" cy="52" r="50.5" pathLength="100" />
          </svg>
          <div className="dispatch-stage__avatar">{emblem}</div>
        </div>

        <div className="dispatch-stage__head">
          <span className="dispatch-stage__title">{title}</span>
          <span className="dispatch-stage__clock" aria-hidden="true" data-testid={`${testId}-clock`}>
            {formatDispatchElapsed(elapsedMs)}
          </span>
        </div>

        {subjectLine ? (
          <p className="dispatch-stage__subject" title={subjectLine}>
            {subjectLine}
          </p>
        ) : null}

        <ol className="dispatch-stage__phases">
          {phases.map((phase, index) => (
            <li key={phase.key} className="dispatch-stage__phase" data-state={phase.state} data-testid={`${testId}-phase-${phase.key}`} style={{ '--dispatch-step': index } as CSSProperties}>
              <span className="dispatch-stage__phase-mark" aria-hidden="true">
                {phase.state === 'done' ? <Check className="dispatch-stage__phase-check" /> : null}
              </span>
              <span className="dispatch-stage__phase-label">{phase.label}</span>
            </li>
          ))}
        </ol>

        <p className="dispatch-stage__patience" data-visible={patience > 0 ? '' : undefined}>
          {patienceText}
        </p>
      </div>
    </div>
  )
}
