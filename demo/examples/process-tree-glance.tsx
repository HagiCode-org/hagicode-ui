import { ProcessTreeSummaryLine, ProcessTreeTabGlance, type ProcessGlanceSnapshot } from '@hagicode/ui/conversation/process-tree-glance'

const node = (pid: number, name: string, isOrphan = false) => ({
  pid,
  parentPid: 1,
  name,
  commandLineRedacted: false,
  commandLineTruncated: false,
  startedAtUtc: '2026-12-26T09:00:00Z',
  cpuPercent: 7.5,
  memoryBytes: 10240,
  status: 'running' as const,
  isOrphan,
})

const snapshot: ProcessGlanceSnapshot = { rootState: 'running', nodes: [node(100, 'claude'), node(101, 'vite', true)] }

export default function Example() {
  return (
    <div className="flex flex-col items-center gap-3 text-xs">
      <span className="flex items-center gap-2 [&_.side-dock-metric]:inline">
        <ProcessTreeTabGlance headline={snapshot} />
      </span>
      <ProcessTreeSummaryLine headline={snapshot} title="Sampled a moment ago" />
    </div>
  )
}
