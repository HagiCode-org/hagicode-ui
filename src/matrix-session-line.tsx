import type { ReactNode } from 'react'
import { toneBackgroundClass, toneDotClass, type StatusTone } from './status-tone.js'
import { cn } from './utils.js'

export interface MatrixSessionLineProgress {
  completed: number
  total: number
  /** Names the bar, such as "3 of 5 tasks done" */
  label: string
}

export interface MatrixSessionLineProps {
  tone: StatusTone
  /** The session needs the user, so its dot glows */
  signal?: boolean
  code?: number | string | null
  title: string
  statusLabel: string
  /** Time of last activity, already formatted */
  timeLabel?: string | null
  /** The leading column of a roomy line */
  avatar?: ReactNode
  /** Who works on the session */
  agentName?: string | null
  /** A checklist's progress, drawn as a thin bar and `completed/total`. Ignored while `total` is 0. */
  progress?: MatrixSessionLineProgress | null
  /** A mark at the end of the second row, such as a scheduled message */
  marker?: ReactNode
}

/**
 * One session in a detail-tier matrix cell: the avatar from the roomy tier, then a status dot, the code, the title and
 * the progress bar; the second row holds the status name, the time and who works on it. It is text inside the cell's
 * button, not a control of its own.
 */
export function MatrixSessionLine({ tone, signal, code, title, statusLabel, timeLabel, avatar, agentName, progress, marker }: MatrixSessionLineProps) {
  const shownProgress = progress && progress.total > 0 ? progress : null
  const dot = <span className={cn('matrix-cell__dot', toneDotClass(tone), signal && 'matrix-cell__dot--glow')} />
  const codeMark = code != null ? <span className="matrix-session-line__code">{`#${code}`}</span> : null
  const time = timeLabel ? (
    <span className="matrix-session-line__time" title={timeLabel}>
      {timeLabel}
    </span>
  ) : null
  const status = <span className={cn('matrix-session-line__status', tone.textClass)}>{statusLabel}</span>
  const lead = avatar ? <span className="matrix-session-line__lead">{avatar}</span> : null
  const agent = agentName ? (
    <span className="matrix-session-line__agent" data-testid="matrix-session-line-agent" title={agentName}>
      {agentName}
    </span>
  ) : null

  return (
    <span className="matrix-session-line" data-testid="matrix-session-line">
      {lead}
      <span className="matrix-session-line__body">
        <span className="matrix-session-line__top">
          {dot}
          {codeMark}
          <span className="matrix-session-line__title" title={title}>
            {title}
          </span>
          {shownProgress && (
            <span role="img" aria-label={shownProgress.label} className="matrix-session-line__track" data-testid="matrix-session-line-track">
              <span className={cn('matrix-session-line__fill', toneBackgroundClass(tone))} style={{ width: `${Math.min(100, (shownProgress.completed / shownProgress.total) * 100)}%` }} />
            </span>
          )}
        </span>
        <span className="matrix-session-line__meta">
          {status}
          {time}
          {agent}
          {shownProgress && <span className="matrix-session-line__count">{`${shownProgress.completed}/${shownProgress.total}`}</span>}
          {marker}
        </span>
      </span>
    </span>
  )
}
