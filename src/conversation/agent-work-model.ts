/** One thing an agent run is waiting on: a subagent, a monitor or other background work. */
export interface AgentWorkItem {
  /** Stable across the snapshots of one run. */
  id: string
  /** Open string; `subagent` and `monitor` have their own labels. */
  kind: string
  /** Another item of the same snapshot that spawned this one. */
  parentId?: string | null
  /** `starting` | `running` | `completed` | `failed` | `stopped`; other values are shown as they are. */
  status: string
  title: string
  detail?: string | null
  startedAt: string
  endedAt?: string | null
  /** Start time plus the declared timeout, for work with a deadline. */
  deadlineAt?: string | null
  summary?: string | null
  /** True while the host keeps the run open because of this item. */
  blocksCompletion: boolean
}

export const parseAgentWorkTime = (value: string | null | undefined): number | null => {
  if (!value) return null
  const time = Date.parse(value)
  return Number.isNaN(time) ? null : time
}

/** An elapsed time as a clock: `mm:ss`, or `h:mm:ss` from one hour on. Negative times read as zero. */
export const formatAgentWorkClock = (milliseconds: number): string => {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000))
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  const pad = (value: number) => String(value).padStart(2, '0')
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`
}

/** Kinds with their own label. `AgentWorkItem.kind` is an open string, so any other value is shown generically. */
const KNOWN_KINDS = ['subagent', 'monitor'] as const
export type KnownAgentWorkKind = (typeof KNOWN_KINDS)[number]
export const isKnownAgentWorkKind = (kind: string): kind is KnownAgentWorkKind => (KNOWN_KINDS as readonly string[]).includes(kind)

/** Statuses with their own icon and label. Any other value is shown with a generic icon and its raw text. */
const KNOWN_STATUSES = ['starting', 'running', 'completed', 'failed', 'stopped'] as const
export type KnownAgentWorkStatus = (typeof KNOWN_STATUSES)[number]
export const isKnownAgentWorkStatus = (status: string): status is KnownAgentWorkStatus => (KNOWN_STATUSES as readonly string[]).includes(status)

/** Item still doing work (`starting` / `running`). An unrecognized status is not active. */
export const isActiveAgentWorkStatus = (status: string): boolean => status === 'starting' || status === 'running'

/** Item that has ended (`completed` / `failed` / `stopped`). An unrecognized status is not terminal. */
export const isTerminalAgentWorkStatus = (status: string): boolean => status === 'completed' || status === 'failed' || status === 'stopped'

/** Whether the host is waiting on this item right now: active and keeping the run open. */
export const isHostWaitingOn = (item: AgentWorkItem): boolean => item.blocksCompletion && isActiveAgentWorkStatus(item.status)

export interface AgentWorkRow {
  item: AgentWorkItem
  /** 0 for a top-level item, 1 for an item hanging under its parent. */
  depth: 0 | 1
}

/**
 * Order the snapshot as a two-level tree: items in start order, each followed by the items that name it as
 * `parentId`. An item whose parent is missing from the snapshot (or is itself) stays at the top level, and so
 * does every member of a parent cycle, so nothing the producer sent can disappear.
 */
export const buildAgentWorkRows = (items: AgentWorkItem[]): AgentWorkRow[] => {
  const startOf = (item: AgentWorkItem) => parseAgentWorkTime(item.startedAt) ?? Number.POSITIVE_INFINITY
  // Array.prototype.sort is stable, so items with the same (or unparsable) start keep the order they arrived in
  const ordered = [...items].sort((left, right) => {
    const a = startOf(left)
    const b = startOf(right)
    return a === b ? 0 : a < b ? -1 : 1
  })

  const ids = new Set(ordered.map((item) => item.id))
  const childrenOf = new Map<string, AgentWorkItem[]>()
  const roots: AgentWorkItem[] = []
  for (const item of ordered) {
    const parentId = item.parentId
    if (parentId && parentId !== item.id && ids.has(parentId)) {
      childrenOf.set(parentId, [...(childrenOf.get(parentId) ?? []), item])
    } else {
      roots.push(item)
    }
  }

  const rows: AgentWorkRow[] = []
  const seen = new Set<string>()
  const visit = (item: AgentWorkItem, depth: 0 | 1) => {
    if (seen.has(item.id)) {
      return
    }
    seen.add(item.id)
    rows.push({ item, depth })
    for (const child of childrenOf.get(item.id) ?? []) {
      visit(child, 1)
    }
  }
  roots.forEach((item) => visit(item, 0))
  ordered.forEach((item) => visit(item, 0))
  return rows
}

/**
 * The two parts of the expanded panel. `current` is everything that has not ended and leads the panel; `ended`
 * is the history. Only an item with a known end moves to the history, so a status this client does not know
 * stays in front, where it cannot be missed.
 */
export interface AgentWorkParts {
  current: AgentWorkItem[]
  ended: AgentWorkItem[]
}

export const splitAgentWork = (items: AgentWorkItem[]): AgentWorkParts => {
  const parts: AgentWorkParts = { current: [], ended: [] }
  for (const item of items) {
    ;(isTerminalAgentWorkStatus(item.status) ? parts.ended : parts.current).push(item)
  }
  return parts
}

/**
 * The history, most recently ended first and flat: it is a log, so recency orders it and a parent no longer
 * groups its children. An item without a parsable end time is ordered by its start, and an item without
 * either goes last.
 */
export const buildAgentWorkHistoryRows = (ended: AgentWorkItem[]): AgentWorkRow[] => {
  const endOf = (item: AgentWorkItem) => parseAgentWorkTime(item.endedAt) ?? parseAgentWorkTime(item.startedAt) ?? Number.NEGATIVE_INFINITY
  return [...ended]
    .sort((left, right) => {
      const a = endOf(left)
      const b = endOf(right)
      return a === b ? 0 : a > b ? -1 : 1
    })
    .map((item) => ({ item, depth: 0 }))
}

/** How the history ended, worst first: a failure is the one thing a collapsed history must not hide. */
export const AGENT_WORK_ENDED_STATUSES = ['failed', 'stopped', 'completed'] as const
export type AgentWorkEndedStatus = (typeof AGENT_WORK_ENDED_STATUSES)[number]
export type AgentWorkEndedCounts = Record<AgentWorkEndedStatus, number>

export const countEndedAgentWork = (ended: AgentWorkItem[]): AgentWorkEndedCounts => {
  const counts: AgentWorkEndedCounts = { failed: 0, stopped: 0, completed: 0 }
  for (const item of ended) {
    if (item.status === 'failed' || item.status === 'stopped' || item.status === 'completed') {
      counts[item.status] += 1
    }
  }
  return counts
}

/**
 * How the panel reads as a whole: `active` while anything runs, otherwise how the run ended (any failure wins,
 * then all-completed, then the rest), and `idle` when nothing is active and no item has a known end.
 */
export type AgentWorkOutcome = 'active' | 'completed' | 'failed' | 'stopped' | 'idle'

export interface AgentWorkSummary {
  total: number
  active: number
  outcome: AgentWorkOutcome
  /** Active items by kind; every kind other than subagent and monitor counts as `others`. */
  subagents: number
  monitors: number
  others: number
  /** True while at least one active item keeps the run open. */
  hostWaiting: boolean
}

export const summarizeAgentWork = (items: AgentWorkItem[]): AgentWorkSummary => {
  const summary: AgentWorkSummary = {
    total: items.length,
    active: 0,
    outcome: 'idle',
    subagents: 0,
    monitors: 0,
    others: 0,
    hostWaiting: false,
  }
  let failed = 0
  let stopped = 0
  let completed = 0
  for (const item of items) {
    if (item.status === 'failed') {
      failed += 1
    } else if (item.status === 'stopped') {
      stopped += 1
    } else if (item.status === 'completed') {
      completed += 1
    }
    if (!isActiveAgentWorkStatus(item.status)) {
      continue
    }
    summary.active += 1
    if (item.kind === 'subagent') {
      summary.subagents += 1
    } else if (item.kind === 'monitor') {
      summary.monitors += 1
    } else {
      summary.others += 1
    }
    summary.hostWaiting ||= item.blocksCompletion
  }
  if (summary.active > 0) {
    summary.outcome = 'active'
  } else if (failed > 0) {
    summary.outcome = 'failed'
  } else if (stopped > 0) {
    summary.outcome = 'stopped'
  } else if (completed > 0) {
    summary.outcome = 'completed'
  }
  return summary
}

/** The status an outcome is drawn with: the panel glyph reuses the row icons. */
export const agentWorkOutcomeStatus = (outcome: AgentWorkOutcome): string => (outcome === 'active' ? 'running' : outcome)

/**
 * The one-shot motion a status change earns: `arrive` when work starts (or starts again), `settle` when it ends,
 * tinted by how it ended. Anything else, such as a change into a status this client does not know, stays still.
 */
export type AgentWorkMotion = { kind: 'arrive' } | { kind: 'settle'; tone: 'completed' | 'failed' | 'stopped' }

/**
 * `previous` is null for something that appears while the panel is already open: it plays the motion of the
 * status it arrives in, so a worker that finished before the first snapshot still shows that it did.
 */
export const describeAgentWorkChange = (previous: string | null, next: string): AgentWorkMotion | null => {
  if (previous === next) {
    return null
  }
  if (isActiveAgentWorkStatus(next)) {
    return { kind: 'arrive' }
  }
  if (next === 'completed' || next === 'failed' || next === 'stopped') {
    return { kind: 'settle', tone: next }
  }
  return null
}

/**
 * Whether anything on screen changes with the clock: an active item (elapsed time) or an item that has not
 * ended and still has a deadline ahead (countdown). When this is false no timer needs to run.
 */
export const hasLiveAgentWorkTimers = (items: AgentWorkItem[], nowMs: number): boolean =>
  items.some((item) => {
    if (isTerminalAgentWorkStatus(item.status)) {
      return false
    }
    const deadline = parseAgentWorkTime(item.deadlineAt)
    return isActiveAgentWorkStatus(item.status) || (deadline !== null && deadline > nowMs)
  })

export type AgentWorkTiming = { type: 'elapsed'; time: string } | { type: 'took'; time: string } | { type: 'endsIn'; time: string } | { type: 'expired' }

/**
 * The time labels of one row, all derived from the item's timestamps and the local clock: elapsed time while
 * the item is active, how long it took once it ended, and for a monitor still waiting on its deadline either
 * the remaining time or `expired` (never a negative time).
 */
export const describeAgentWorkTiming = (item: AgentWorkItem, nowMs: number): AgentWorkTiming[] => {
  const timings: AgentWorkTiming[] = []
  const startedAt = parseAgentWorkTime(item.startedAt)

  if (isActiveAgentWorkStatus(item.status)) {
    if (startedAt !== null) {
      timings.push({ type: 'elapsed', time: formatAgentWorkClock(nowMs - startedAt) })
    }
  } else if (isTerminalAgentWorkStatus(item.status)) {
    const endedAt = parseAgentWorkTime(item.endedAt)
    if (startedAt !== null && endedAt !== null) {
      timings.push({ type: 'took', time: formatAgentWorkClock(endedAt - startedAt) })
    }
  }

  const deadline = parseAgentWorkTime(item.deadlineAt)
  if (deadline !== null && !isTerminalAgentWorkStatus(item.status)) {
    // Round up so the countdown reads 00:01 until the deadline has really passed
    timings.push(deadline > nowMs ? { type: 'endsIn', time: formatAgentWorkClock(Math.ceil((deadline - nowMs) / 1000) * 1000) } : { type: 'expired' })
  }

  return timings
}
