import { memo, useState, type ReactNode } from 'react'
import { useUiText } from '../ui-text.js'
import { describeAgentWorkTiming, isActiveAgentWorkStatus, isHostWaitingOn, isKnownAgentWorkKind, isKnownAgentWorkStatus, type AgentWorkItem } from './agent-work-model.js'
import { useAgentWorkMotion } from './use-agent-work-motion.js'

interface AgentWorkItemRowProps {
  item: AgentWorkItem
  depth: 0 | 1
  /** Local clock (ms); only read by rows that show elapsed time or a countdown. */
  now: number
  /** The row appeared while the panel was already open: it enters, and plays the motion of the status it came in. */
  arrivedLive?: boolean
  /** Extra content under the row, such as the messages a subagent wrote. */
  renderDetail?: (item: AgentWorkItem) => ReactNode
}

const StatusSvg = ({ status, size, children }: { status: string; size: number; children: ReactNode }) => (
  <svg className={`todo-task-icon agent-work-icon agent-work-icon-${status}`} width={size} height={size} viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    {children}
  </svg>
)

// The ring of an ended item: its fill and its glyph are separate nodes so the settle motion can fade the one in
// and draw the other (`pathLength="1"` makes the dash offset independent of the real path length)
const EndedDisc = () => <circle className="agent-work-disc" cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.2" />

interface AgentWorkStatusIconProps {
  /** A known status draws its own shape; any other value draws the generic "unknown" one. */
  status: string
  size?: number
}

/**
 * Every status has its own shape, so the state does not depend on colour alone. Each shape is keyed by its
 * status: a change remounts the icon, which is what starts the arrive/settle motion on a fresh node.
 */
export const AgentWorkStatusIcon = memo(function AgentWorkStatusIcon({ status, size = 16 }: AgentWorkStatusIconProps) {
  switch (isKnownAgentWorkStatus(status) ? status : 'unknown') {
    // Hollow ring with clock hands
    case 'starting':
      return (
        <StatusSvg key="starting" status="starting" size={size}>
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" />
          <path d="M8 5V8L10 9.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </StatusSvg>
      )
    // Dashed ring around a solid dot. Six even dashes (`pathLength`) so the busy rotation has no visible seam.
    case 'running':
      return (
        <StatusSvg key="running" status="running" size={size}>
          <circle cx="8" cy="8" r="6" pathLength="30" stroke="currentColor" strokeWidth="2" strokeDasharray="3 2" />
          <circle cx="8" cy="8" r="2" fill="currentColor" />
        </StatusSvg>
      )
    // Filled ring with a check
    case 'completed':
      return (
        <StatusSvg key="completed" status="completed" size={size}>
          <EndedDisc />
          <path className="agent-work-draw" d="M5 8L7 10L11 6" pathLength="1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </StatusSvg>
      )
    // Filled ring with a cross
    case 'failed':
      return (
        <StatusSvg key="failed" status="failed" size={size}>
          <EndedDisc />
          <path className="agent-work-draw" d="M5.8 5.8L10.2 10.2M10.2 5.8L5.8 10.2" pathLength="1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </StatusSvg>
      )
    // Filled ring with a square
    case 'stopped':
      return (
        <StatusSvg key="stopped" status="stopped" size={size}>
          <EndedDisc />
          <rect className="agent-work-stop-dot" x="5.5" y="5.5" width="5" height="5" rx="0.75" fill="currentColor" />
        </StatusSvg>
      )
    // Ring with a question mark, for a status this client does not know
    default:
      return (
        <StatusSvg key="unknown" status="unknown" size={size}>
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" strokeDasharray="1.5 2.5" strokeLinecap="round" />
          <path d="M6.4 6.4C6.4 5.5 7.1 5 8 5C8.9 5 9.6 5.6 9.6 6.4C9.6 7.5 8 7.5 8 8.9M8 10.7V10.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </StatusSvg>
      )
  }
})

const HourglassIcon = () => (
  <svg width="12" height="12" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M4.5 2H11.5M4.5 14H11.5M5 2C5 5 8 6 8 8C8 10 5 11 5 14M11 2C11 5 8 6 8 8C8 10 11 11 11 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/**
 * The "host is waiting" marker, shared by the panel header and the rows. `animated` plays its arrival once
 * (it fades in and the hourglass turns over); the header sets it, because there the marker appears as an event.
 */
export const HostWaitingMarker = memo(function HostWaitingMarker({ animated = false }: { animated?: boolean }) {
  const t = useUiText()
  return (
    <span className={animated ? 'agent-work-waiting agent-work-waiting-arrive' : 'agent-work-waiting'}>
      <HourglassIcon />
      {t('chat.agentWork.hostWaiting')}
    </span>
  )
})

export const AgentWorkItemRow = memo(function AgentWorkItemRow({ item, depth, now, arrivedLive = false, renderDetail }: AgentWorkItemRowProps) {
  const t = useUiText()
  // Fixed for the lifetime of the row: only a row that appeared live enters, so reopening the panel is quiet
  const [entersLive] = useState(arrivedLive)
  const motion = useAgentWorkMotion(item.status, arrivedLive)
  const knownStatus = isKnownAgentWorkStatus(item.status)
  const kindLabel = isKnownAgentWorkKind(item.kind) ? t(`chat.agentWork.kind.${item.kind}`) : t('chat.agentWork.kind.generic')
  const statusLabel = knownStatus ? t(`chat.agentWork.status.${item.status}`) : item.status
  const title = item.title.trim()
  const timings = describeAgentWorkTiming(item, now)

  return (
    <div
      className={['todo-task-item', 'agent-work-row', depth === 1 ? 'agent-work-row-child' : '', isActiveAgentWorkStatus(item.status) ? 'agent-work-row-active' : ''].filter(Boolean).join(' ')}
      role="listitem"
      aria-level={depth + 1}
      data-status={item.status}
      data-entering={entersLive ? '' : undefined}
      data-motion={motion?.kind}
      data-tone={motion ? (motion.kind === 'settle' ? motion.tone : 'running') : undefined}
    >
      <span className="todo-task-icon-wrapper agent-work-icon-wrapper">
        <AgentWorkStatusIcon status={item.status} />
      </span>
      <div className="agent-work-row-body">
        <div className="agent-work-row-main">
          <span className={`agent-work-kind ${isKnownAgentWorkKind(item.kind) ? `agent-work-kind-${item.kind}` : 'agent-work-kind-generic'}`} title={item.kind}>
            {kindLabel}
          </span>
          {title && <span className="agent-work-title">{title}</span>}
          <span className="agent-work-meta">
            <span className={`agent-work-status agent-work-status-${knownStatus ? item.status : 'unknown'}`}>{statusLabel}</span>
            {timings.map((timing) => (
              <span key={timing.type} className={`agent-work-time agent-work-time-${timing.type}`}>
                {timing.type === 'expired' ? t('chat.agentWork.time.expired') : t(`chat.agentWork.time.${timing.type}`, { time: timing.time })}
              </span>
            ))}
            {isHostWaitingOn(item) && <HostWaitingMarker />}
          </span>
        </div>
        {item.detail && (
          <div className="agent-work-detail" title={item.detail}>
            {item.detail}
          </div>
        )}
        {item.summary && (
          <div className="agent-work-summary" title={item.summary}>
            {item.summary}
          </div>
        )}
        {renderDetail?.(item)}
      </div>
    </div>
  )
})
