import { Fragment, memo, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { useUiText } from '../ui-text.js'
import type { UiTranslate } from '../ui-text.js'
import { AgentWorkItemRow, AgentWorkStatusIcon, HostWaitingMarker } from './agent-work-item-row.js'
import {
  AGENT_WORK_ENDED_STATUSES,
  agentWorkOutcomeStatus,
  buildAgentWorkHistoryRows,
  buildAgentWorkRows,
  countEndedAgentWork,
  hasLiveAgentWorkTimers,
  splitAgentWork,
  summarizeAgentWork,
  type AgentWorkEndedCounts,
  type AgentWorkEndedStatus,
  type AgentWorkItem,
  type AgentWorkSummary,
} from './agent-work-model.js'
import { useAgentWorkMotion } from './use-agent-work-motion.js'
import { useNow } from './use-now.js'

export interface AgentWorkListProps {
  items: AgentWorkItem[]
  /** Extra content under a row, such as the messages a subagent wrote. Keep it stable between renders. */
  renderItemDetail?: (item: AgentWorkItem) => ReactNode
  isExpanded: boolean
  onToggleExpand: () => void
  /** `card` is the sibling card in the chat drawer rail: bordered, with the body capped in height and scrolled inside. */
  variant?: 'inline' | 'card'
  /**
   * The body only, for a host that supplies its own header and scroll region (the side dock). No header, border or
   * height cap renders; `isExpanded` decides whether the body is mounted.
   */
  bare?: boolean
}

const ChevronDownIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ChevronUpIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M4 10L8 6L12 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** One count in the history's tally. A count that grew while the history was on screen plays the outcome's settle once. */
const HistoryTally = memo(function HistoryTally({ status, count, landed }: { status: AgentWorkEndedStatus; count: number; landed: boolean }) {
  const t = useUiText()
  const motion = useAgentWorkMotion(status, landed)

  return (
    <span className={`agent-work-tally agent-work-tally-${status}`} data-motion={motion?.kind} data-tone={motion ? (motion.kind === 'settle' ? motion.tone : 'running') : undefined}>
      <span className="agent-work-glyph-wrapper">
        <AgentWorkStatusIcon status={status} size={12} />
      </span>
      {t(`chat.agentWork.history.summary.${status}`, { count })}
    </span>
  )
})

/**
 * The finished work, collapsed behind one line that still says how it went: a failure stays visible without
 * opening anything. The rows are a log, newest first. Each is mounted only while the history is open.
 */
const AgentWorkHistory = memo(function AgentWorkHistory({
  items,
  counts,
  landed,
  renderItemDetail,
}: {
  items: AgentWorkItem[]
  counts: AgentWorkEndedCounts
  renderItemDetail?: (item: AgentWorkItem) => ReactNode
  /** The statuses whose count grew since the last commit */
  landed: Record<AgentWorkEndedStatus, boolean>
}) {
  const t = useUiText()
  const listId = useId()
  const [isOpen, setIsOpen] = useState(false)
  const rows = useMemo(() => buildAgentWorkHistoryRows(items), [items])
  // A finished row reads no clock, so one frozen value keeps the rows from re-rendering on every tick
  const [frozenNow] = useState(() => Date.now())

  const shownStatuses = AGENT_WORK_ENDED_STATUSES.filter((status) => counts[status] > 0)

  return (
    <div className="agent-work-history">
      <button type="button" className="agent-work-history-header" onClick={() => setIsOpen((open) => !open)} aria-expanded={isOpen} aria-controls={isOpen ? listId : undefined}>
        <span className="agent-work-chevron">{isOpen ? <ChevronUpIcon /> : <ChevronDownIcon />}</span>
        <span className="agent-work-history-title">{t('chat.agentWork.history.title')}</span>
        {/* Whitespace between the flex items does not render, but keeps the button's accessible name readable */}{' '}
        <span className="agent-work-tally-line">
          {shownStatuses.map((status, index) => (
            <Fragment key={status}>
              {index > 0 && ' '}
              {/* Keyed by its count, so a new count re-enters instead of swapping silently */}
              <HistoryTally key={`${status}:${counts[status]}`} status={status} count={counts[status]} landed={landed[status]} />
            </Fragment>
          ))}
        </span>
      </button>

      {isOpen && (
        <div id={listId} className="agent-work-history-list" role="list" aria-label={t('chat.agentWork.history.listAriaLabel')}>
          {rows.map(({ item, depth }) => (
            <AgentWorkItemRow key={item.id} item={item} depth={depth} now={frozenNow} renderDetail={renderItemDetail} />
          ))}
        </div>
      )}
    </div>
  )
})

/**
 * What the expanded panel shows: what is running leads, the finished work follows, collapsed. This is the only
 * place with a clock: it is mounted only while the panel is expanded, and its one-second timer runs only while
 * something on screen depends on the time (see `hasLiveAgentWorkTimers`).
 */
const AgentWorkBody = memo(function AgentWorkBody({ items, id, renderItemDetail }: { items: AgentWorkItem[]; id: string; renderItemDetail?: (item: AgentWorkItem) => ReactNode }) {
  const t = useUiText()
  const { current, ended } = useMemo(() => splitAgentWork(items), [items])
  const rows = useMemo(() => buildAgentWorkRows(current), [current])
  const counts = useMemo(() => countEndedAgentWork(ended), [ended])
  // Re-evaluated on every tick, so the timer stops by itself once the last deadline has passed
  const now = useNow(hasLiveAgentWorkTimers(items, Date.now()))

  // The ids that were running at the last commit. A row that is not in the set joined the running part live, as
  // new work or as work that started again, and gets to enter; the set is only replaced after commit, so every
  // render of the live row still sees it as new.
  const knownIds = useRef<Set<string> | null>(null)
  if (knownIds.current === null) {
    knownIds.current = new Set(current.map((item) => item.id))
  }
  useEffect(() => {
    knownIds.current = new Set(current.map((item) => item.id))
  }, [current])

  // The history counts at the last commit. A count above it grew just now, which is what earns its tally the
  // settle motion; it lives here, not in the history, because the first item to end mounts the history itself.
  const committedCounts = useRef(counts)
  const landed = useMemo(
    () => ({
      failed: counts.failed > committedCounts.current.failed,
      stopped: counts.stopped > committedCounts.current.stopped,
      completed: counts.completed > committedCounts.current.completed,
    }),
    [counts],
  )
  useEffect(() => {
    committedCounts.current = counts
  }, [counts])

  return (
    <div id={id} className="agent-work-body">
      {rows.length > 0 ? (
        <div className="agent-work-content" role="list" aria-label={t('chat.agentWork.running.listAriaLabel')}>
          {rows.map(({ item, depth }) => (
            <AgentWorkItemRow key={item.id} item={item} depth={depth} now={now} arrivedLive={!knownIds.current?.has(item.id)} renderDetail={renderItemDetail} />
          ))}
        </div>
      ) : (
        // Keeps the part in place when nothing runs, instead of the history jumping up to take its spot
        <p className="agent-work-empty">{t('chat.agentWork.running.empty')}</p>
      )}

      {ended.length > 0 && <AgentWorkHistory items={ended} counts={counts} landed={landed} renderItemDetail={renderItemDetail} />}
    </div>
  )
})

/** The one-line state of the agent work: what runs, or how many items there are when nothing does. */
function agentWorkHeadline(summary: AgentWorkSummary, t: UiTranslate): string {
  const parts = [
    summary.subagents > 0 ? t('chat.agentWork.headline.subagents', { count: summary.subagents }) : '',
    summary.monitors > 0 ? t('chat.agentWork.headline.monitors', { count: summary.monitors }) : '',
    summary.others > 0 ? t('chat.agentWork.headline.others', { count: summary.others }) : '',
  ].filter(Boolean)
  return summary.active > 0 ? t('chat.agentWork.headline.running', { summary: parts.join(t('chat.agentWork.headline.separator')) }) : t('chat.agentWork.headline.idle', { count: summary.total })
}

/**
 * What the side dock's tab shows for agent work while it is collapsed: the outcome glyph and one number (what runs,
 * or the total when nothing does). The glyph carries the arrive and settle motion the panel header used to carry, so
 * a finished run is still visible without opening anything.
 */
export const AgentWorkTabGlance = memo(function AgentWorkTabGlance({ items }: { items: AgentWorkItem[] }) {
  const summary = useMemo(() => summarizeAgentWork(items), [items])
  const outcomeStatus = agentWorkOutcomeStatus(summary.outcome)
  const motion = useAgentWorkMotion(outcomeStatus)

  return (
    // `agent-work-list` scopes the tone and motion rules of the panel; `agent-work-glance` strips its box
    <span className="agent-work-list agent-work-glance">
      <span className="agent-work-glance-body" data-motion={motion?.kind} data-tone={motion ? (motion.kind === 'settle' ? motion.tone : 'running') : undefined}>
        <span className="agent-work-glyph-wrapper">
          <AgentWorkStatusIcon status={outcomeStatus} size={14} />
        </span>
        <span className="side-dock-figure">{summary.active > 0 ? summary.active : summary.total}</span>
      </span>
    </span>
  )
})

/** The full state line the dock shows above the agent work rows: glyph, headline and the host-waiting marker. */
export const AgentWorkSummaryLine = memo(function AgentWorkSummaryLine({ items }: { items: AgentWorkItem[] }) {
  const t = useUiText()
  const summary = useMemo(() => summarizeAgentWork(items), [items])
  const outcomeStatus = agentWorkOutcomeStatus(summary.outcome)

  return (
    <span className="agent-work-list agent-work-glance">
      <span className="agent-work-status-line">
        <span className="agent-work-glyph-wrapper">
          <AgentWorkStatusIcon status={outcomeStatus} size={14} />
        </span>
        <span className="agent-work-headline">{agentWorkHeadline(summary, t)}</span>
        {summary.hostWaiting && <HostWaitingMarker animated />}
      </span>
    </span>
  )
})

/**
 * Panel for what the host is waiting on during a run (subagents and monitors). It reads only the agent work
 * snapshot it is given, never the TODO list, and renders nothing for an empty snapshot.
 */
export const AgentWorkList = memo(function AgentWorkList({ items, renderItemDetail, isExpanded, onToggleExpand, variant = 'inline', bare = false }: AgentWorkListProps) {
  const t = useUiText()
  const contentId = useId()
  const summary = useMemo(() => summarizeAgentWork(items), [items])
  // How the work as a whole ends is the panel's focal moment, and it must show while the panel is collapsed
  const outcomeStatus = agentWorkOutcomeStatus(summary.outcome)
  const motion = useAgentWorkMotion(outcomeStatus)

  if (items.length === 0) {
    return null
  }

  if (bare) {
    return <div className="agent-work-list agent-work-list--bare">{isExpanded && <AgentWorkBody items={items} id={contentId} renderItemDetail={renderItemDetail} />}</div>
  }

  const headline = agentWorkHeadline(summary, t)

  return (
    <div
      className={`agent-work-list ${isExpanded ? 'agent-work-list-expanded' : 'agent-work-list-collapsed'} ${variant === 'card' ? 'agent-work-list--card' : ''}`}
      role="region"
      aria-label={t('chat.agentWork.regionAriaLabel', { active: summary.active, total: summary.total })}
    >
      <button
        type="button"
        className="agent-work-header"
        onClick={onToggleExpand}
        aria-expanded={isExpanded}
        aria-controls={isExpanded ? contentId : undefined}
        data-motion={motion?.kind}
        data-tone={motion ? (motion.kind === 'settle' ? motion.tone : 'running') : undefined}
      >
        <span className="agent-work-chevron">{isExpanded ? <ChevronUpIcon /> : <ChevronDownIcon />}</span>
        <span className="agent-work-header-title">{t('chat.agentWork.title')}</span>
        {/* Whitespace between the flex items does not render, but keeps the button's accessible name readable */}{' '}
        <span className="agent-work-status-line">
          {/* Same icon vocabulary as the rows, so a collapsed panel still shows busy, done, failed or stopped */}
          <span className="agent-work-glyph-wrapper">
            <AgentWorkStatusIcon status={outcomeStatus} size={14} />
          </span>
          {/* Keyed by its text, so a change in the counts re-enters instead of swapping silently */}
          <span key={headline} className="agent-work-headline">
            {headline}
          </span>
        </span>{' '}
        {summary.hostWaiting && <HostWaitingMarker animated />}
      </button>

      {variant === 'card' ? (
        <div className="agent-work-card-body">{isExpanded && <AgentWorkBody items={items} id={contentId} renderItemDetail={renderItemDetail} />}</div>
      ) : (
        isExpanded && <AgentWorkBody items={items} id={contentId} renderItemDetail={renderItemDetail} />
      )}
    </div>
  )
})
