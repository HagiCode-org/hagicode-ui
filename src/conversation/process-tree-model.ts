export type ProcessStatusName = 'running' | 'inaccessible' | 'exited'

/** Termination scope: the process alone, or the process and its descendants. */
export type ProcessTerminateScope = 'process' | 'subtree'

/** One process of a sample. */
export interface ProcessNode {
  pid: number
  parentPid: number
  name: string
  commandLine?: string | null
  commandLineRedacted: boolean
  commandLineTruncated: boolean
  startedAtUtc: string
  cpuPercent?: number | null
  memoryBytes?: number | null
  status: ProcessStatusName
  isOrphan: boolean
}

/** One sample of a process tree. `rootState` is `running` while the root process lives. */
export interface ProcessSnapshot {
  nodes: ProcessNode[]
  rootState: string
}

/** A row of the rendered tree. `key` is the identity (pid plus start time), stable across samples. */
export interface ProcessTreeRow {
  key: string
  node: ProcessNode
  depth: number
  hasChildren: boolean
  expanded: boolean
  /** The CLI main process: the earliest-started top-level node of the main tree when the root is running. */
  isMain: boolean
}

export interface ProcessTreeModel {
  /** The session's tree: parent links, top-level fallback for parents missing from the sample. */
  mainRows: ProcessTreeRow[]
  /** Processes still attributed to the session whose parent exited, flat, by pid. */
  orphanRows: ProcessTreeRow[]
}

/** Identity of a node: PID plus start time, never the executable path. */
export const processIdentityKey = (node: Pick<ProcessNode, 'pid' | 'startedAtUtc'>): string => `${node.pid}@${node.startedAtUtc}`

const byPid = (left: ProcessNode, right: ProcessNode) => left.pid - right.pid

const byStartedAt = (left: ProcessNode, right: ProcessNode) => Date.parse(left.startedAtUtc) - Date.parse(right.startedAtUtc) || left.pid - right.pid

/**
 * Builds the rows from one snapshot. Non-orphan nodes form the tree through `parentPid`; a node whose parent is not in
 * the tree is shown at the top level. Orphans are kept out of the tree and listed in their own group, so an orphan is
 * never shown as a child of a process that is gone. `collapsed` holds identity keys of rows whose children are hidden.
 */
export function buildProcessTreeModel(snapshot: ProcessSnapshot | null | undefined, collapsed: ReadonlySet<string> = new Set()): ProcessTreeModel {
  const nodes = snapshot?.nodes ?? []
  const treeNodes = nodes.filter((node) => !node.isOrphan)
  const orphanNodes = nodes.filter((node) => node.isOrphan).sort(byPid)

  const treePids = new Set(treeNodes.map((node) => node.pid))
  const childrenByPid = new Map<number, ProcessNode[]>()
  const tops: ProcessNode[] = []
  for (const node of treeNodes) {
    if (node.parentPid === node.pid || !treePids.has(node.parentPid)) {
      tops.push(node)
      continue
    }
    const siblings = childrenByPid.get(node.parentPid) ?? []
    siblings.push(node)
    childrenByPid.set(node.parentPid, siblings)
  }
  tops.sort(byPid)
  childrenByPid.forEach((siblings) => siblings.sort(byPid))

  const mainCandidate = snapshot?.rootState === 'running' && tops.length > 0 ? [...tops].sort(byStartedAt)[0] : null
  const mainKey = mainCandidate ? processIdentityKey(mainCandidate) : null

  const mainRows: ProcessTreeRow[] = []
  const visited = new Set<ProcessNode>()
  const visit = (node: ProcessNode, depth: number) => {
    if (visited.has(node)) {
      return
    }
    visited.add(node)
    const key = processIdentityKey(node)
    const children = childrenByPid.get(node.pid) ?? []
    const expanded = !collapsed.has(key)
    mainRows.push({
      key,
      node,
      depth,
      hasChildren: children.length > 0,
      expanded,
      isMain: key === mainKey,
    })
    if (expanded) {
      children.forEach((child) => visit(child, depth + 1))
    }
  }
  tops.forEach((node) => visit(node, 0))

  const orphanRows: ProcessTreeRow[] = orphanNodes.map((node) => ({
    key: processIdentityKey(node),
    node,
    depth: 0,
    hasChildren: false,
    expanded: true,
    isMain: false,
  }))

  return { mainRows, orphanRows }
}

/** Why a row cannot be terminated, or null when it can (status `running`, orphans included). */
export function terminateBlockReason(node: Pick<ProcessNode, 'status'>): 'inaccessible' | 'exited' | null {
  if (node.status === 'inaccessible') {
    return 'inaccessible'
  }
  if (node.status === 'exited') {
    return 'exited'
  }
  return null
}

/** Number of live descendants of a process in the sample. Exited entries do not count. */
export function countDescendants(nodes: readonly ProcessNode[], target: Pick<ProcessNode, 'pid' | 'startedAtUtc'>): number {
  const childrenByPid = new Map<number, ProcessNode[]>()
  for (const node of nodes) {
    if (node.status === 'exited' || node.parentPid === node.pid) {
      continue
    }
    const siblings = childrenByPid.get(node.parentPid) ?? []
    siblings.push(node)
    childrenByPid.set(node.parentPid, siblings)
  }

  const seen = new Set<string>([processIdentityKey(target)])
  const queue = [target.pid]
  let count = 0
  while (queue.length > 0) {
    const parentPid = queue.shift()!
    for (const child of childrenByPid.get(parentPid) ?? []) {
      const key = processIdentityKey(child)
      if (seen.has(key)) {
        continue
      }
      seen.add(key)
      count += 1
      queue.push(child.pid)
    }
  }
  return count
}

/** CPU percent with one decimal, or a dash when the platform gave no value. */
export function formatCpuPercent(value: number | null | undefined): string {
  return typeof value === 'number' && Number.isFinite(value) ? `${value.toFixed(1)}%` : '–'
}

/** Memory in the largest unit that keeps the number under 1024, or a dash when there is no value. */
export function formatMemoryBytes(value: number | null | undefined): string {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return '–'
  }
  const units = ['B', 'KB', 'MB', 'GB', 'TB']
  let size = value
  let unit = 0
  while (size >= 1024 && unit < units.length - 1) {
    size /= 1024
    unit += 1
  }
  const digits = unit >= 3 || (unit >= 2 && size < 10) ? 1 : 0
  return `${size.toFixed(digits)} ${units[unit]}`
}

/** Count of rows that are real processes (exited entries are shown once, but are not live). */
export function countLiveNodes(nodes: readonly ProcessNode[]): number {
  return nodes.filter((node) => node.status !== 'exited').length
}

/** What the collapsed card shows: the whole sample in one line. Totals count live rows only. */
export interface ProcessTreeSummary {
  /** Live rows, the same figure the expanded header counts. */
  liveCount: number
  /** Sum of the CPU of live rows, or null when no live row reported one. */
  cpuPercent: number | null
  /** Sum of the memory of live rows, or null when no live row reported one. */
  memoryBytes: number | null
  orphanCount: number
  /** The CLI main process, or null when the root is not running. */
  main: ProcessNode | null
}

/** Reads the totals of one snapshot. Exited entries are listed but never add to CPU or memory. */
export function summarizeProcessTree(snapshot: ProcessSnapshot): ProcessTreeSummary {
  const live = snapshot.nodes.filter((node) => node.status !== 'exited')
  const cpuValues = live.map((node) => node.cpuPercent).filter((value): value is number => typeof value === 'number' && Number.isFinite(value))
  const memoryValues = live.map((node) => node.memoryBytes).filter((value): value is number => typeof value === 'number' && Number.isFinite(value) && value >= 0)
  const main = buildProcessTreeModel(snapshot).mainRows.find((row) => row.isMain)?.node ?? null
  return {
    liveCount: live.length,
    cpuPercent: cpuValues.length > 0 ? cpuValues.reduce((sum, value) => sum + value, 0) : null,
    memoryBytes: memoryValues.length > 0 ? memoryValues.reduce((sum, value) => sum + value, 0) : null,
    orphanCount: live.filter((node) => node.isOrphan).length,
    main,
  }
}
