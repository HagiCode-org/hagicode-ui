import type { CSSProperties, ReactNode } from 'react'
import { toneDotClass, type StatusTone } from './status-tone.js'
import { cn } from './utils.js'

export interface MatrixBarSegment {
  key: string
  /** Colour class of the segment; it is filled with currentColor */
  className: string
  grow: number
}

/** A group's make-up or round steps as one thin segmented bar. Its label says the same in words. */
export function MatrixLineBar({ segments, label }: { segments: readonly MatrixBarSegment[]; label: string }) {
  return (
    <span role="img" aria-label={label} title={label} className="matrix-line-bar" data-testid="matrix-line-bar">
      {segments.map((segment, index) => (
        <span key={segment.key} data-segment={segment.key} className={cn('matrix-line-bar__seg', segment.className)} style={{ flexGrow: segment.grow, '--seg-i': index } as CSSProperties} />
      ))}
    </span>
  )
}

export interface MatrixGroupLineProps {
  kind: 'saga' | 'loop'
  title: string
  tone: StatusTone
  /** The group needs the user, so its dot glows */
  signal?: boolean
  /** The group's mark in the leading column, where a session shows its avatar. Omitted when the line has no room for it. */
  lead?: ReactNode
  /** The second row, in the places a session line uses: status and time first, bar and number at the right edge */
  children: ReactNode
}

/**
 * The skeleton a Saga group and an Agent Loop share with a session line: the leading column, the status dot, a short
 * identifier where a session has its `#code`, the title, then the meta row. The identifier names the kind of group,
 * so the three kinds line up and still read apart.
 */
export function MatrixGroupLine({ kind, title, tone, signal, lead, children }: MatrixGroupLineProps) {
  return (
    <span className="matrix-session-line" data-testid="matrix-session-line" data-kind={kind} data-saga-group={kind === 'saga' ? 'true' : undefined}>
      {lead && (
        <span aria-hidden="true" className="matrix-session-line__lead">
          {lead}
        </span>
      )}
      <span className="matrix-session-line__body">
        <span className="matrix-session-line__top">
          <span className={cn('matrix-cell__dot', toneDotClass(tone), signal && 'matrix-cell__dot--glow')} />
          {/* Saga and Loop are product names, the same in every locale */}
          <span className="matrix-session-line__tag">{kind === 'saga' ? 'Saga' : 'Loop'}</span>
          <span className="matrix-session-line__title" title={title}>
            {title}
          </span>
        </span>
        <span className="matrix-session-line__meta">{children}</span>
      </span>
    </span>
  )
}
