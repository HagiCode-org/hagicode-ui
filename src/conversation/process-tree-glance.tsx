import { useMemo } from 'react'
import { Unlink } from 'lucide-react'
import { ProcessStatus } from './process-tree-row.js'
import { formatCpuPercent, formatMemoryBytes, summarizeProcessTree, type ProcessSnapshot } from './process-tree-model.js'

/** A sample with what says whether this platform can sample at all. */
export type ProcessGlanceSnapshot = ProcessSnapshot & { platform?: string }

export interface ProcessTreeGlanceLabels {
  orphan: string
  cpu: string
  memory: string
  unsupported: string
  noRoot: string
}

const DEFAULT_LABELS: ProcessTreeGlanceLabels = {
  orphan: 'orphan',
  cpu: 'CPU',
  memory: 'Memory',
  unsupported: 'Process sampling is not available on this platform.',
  noRoot: 'No process is running.',
}

export interface ProcessTreeGlanceProps {
  headline: ProcessGlanceSnapshot | null
  labels?: Partial<ProcessTreeGlanceLabels>
}

/**
 * What a side dock's Processes tab shows while the dock is collapsed: the live process count first, then CPU and memory
 * (the dock hides these two when it is narrow) and the orphan badge. A platform without sampling or a session without a
 * root process has no figures, so the tab keeps only its label. Styled by `side-dock.css` and `process-tree.css`.
 */
export function ProcessTreeTabGlance({ headline, labels }: ProcessTreeGlanceProps) {
  const summary = useMemo(() => (headline ? summarizeProcessTree(headline) : null), [headline])

  if (!headline || !summary || headline.platform === 'unsupported' || headline.rootState === 'none') {
    return null
  }

  return (
    <>
      <span className="side-dock-figure" data-testid="process-tree-count">
        {summary.liveCount}
      </span>
      <span className="side-dock-metric" data-metric="cpu" data-testid="process-tree-glance-cpu">
        {formatCpuPercent(summary.cpuPercent)}
      </span>
      <span className="side-dock-metric" data-metric="memory" data-testid="process-tree-glance-memory">
        {formatMemoryBytes(summary.memoryBytes)}
      </span>
      {summary.orphanCount > 0 ? <OrphanBadge count={summary.orphanCount} label={labels?.orphan ?? DEFAULT_LABELS.orphan} testId="process-tree-glance-orphans" /> : null}
    </>
  )
}

/** How many live processes lost their parent: the one warning the collapsed tab and the state line both carry. */
function OrphanBadge({ count, label, testId }: { count: number; label: string; testId?: string }) {
  return (
    <span className="process-tree-orphan-badge" data-testid={testId} title={label}>
      <Unlink width={11} height={11} aria-hidden="true" />
      <span aria-hidden="true">{count}</span>
      <span className="sr-only">
        {count} {label}
      </span>
    </span>
  )
}

/**
 * The full line a side dock shows above the process rows: the main process and its state, the labelled CPU and memory
 * totals and the orphan badge. `title` says how old the sample is, written out by the app.
 */
export function ProcessTreeSummaryLine({ headline, title, labels }: ProcessTreeGlanceProps & { title?: string }) {
  const summary = useMemo(() => (headline ? summarizeProcessTree(headline) : null), [headline])
  const text = { ...DEFAULT_LABELS, ...labels }

  if (!headline || !summary) {
    return null
  }

  const unsupported = headline.platform === 'unsupported'
  const noRoot = headline.rootState === 'none'

  return (
    <span className="side-dock-process-glance" data-testid="process-tree-glance" title={title}>
      {unsupported ? (
        <span className="process-tree-glance-note">{text.unsupported}</span>
      ) : noRoot ? (
        <span className="process-tree-glance-note">{text.noRoot}</span>
      ) : (
        <>
          {summary.main ? (
            <span className="process-tree-glance-main" data-testid="process-tree-glance-main" data-status={summary.main.status}>
              <span className="process-tree-glance-name">{summary.main.name}</span>
              {summary.main.status !== 'running' ? <ProcessStatus status={summary.main.status} orphan={false} /> : null}
            </span>
          ) : null}
          <span className="process-tree-glance-metric">
            <span className="process-tree-glance-label">{text.cpu}</span>
            <span className="process-tree-glance-value">{formatCpuPercent(summary.cpuPercent)}</span>
          </span>
          <span className="process-tree-glance-metric">
            <span className="process-tree-glance-label">{text.memory}</span>
            <span className="process-tree-glance-value">{formatMemoryBytes(summary.memoryBytes)}</span>
          </span>
          {summary.orphanCount > 0 ? <OrphanBadge count={summary.orphanCount} label={text.orphan} /> : null}
        </>
      )}
    </span>
  )
}
