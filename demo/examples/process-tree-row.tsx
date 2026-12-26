import { useState } from 'react'
import { buildProcessTreeModel, type ProcessNode } from '@hagicode/ui/conversation/process-tree-model'
import { ProcessTreeRow } from '@hagicode/ui/conversation/process-tree-row'

const node = (pid: number, parentPid: number, name: string): ProcessNode => ({
  pid,
  parentPid,
  name,
  commandLine: `${name} --watch`,
  commandLineRedacted: false,
  commandLineTruncated: false,
  startedAtUtc: '2026-01-01T00:00:00Z',
  cpuPercent: 3.5,
  memoryBytes: 182_000_000,
  status: 'running',
  isOrphan: false,
})
const NODES = [node(100, 1, 'agent'), node(101, 100, 'node'), node(102, 101, 'vite')]

export default function Example() {
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(new Set())
  const [menu, setMenu] = useState<string | null>(null)
  const [asked, setAsked] = useState('')
  const toggle = (key: string) => {
    const next = new Set(collapsed)
    if (!next.delete(key)) next.add(key)
    setCollapsed(next)
  }
  return (
    <div className="w-full" style={{ container: 'ptree / inline-size' }}>
      <ul className="process-tree-list">
        {buildProcessTreeModel({ nodes: NODES, rootState: 'running' }, collapsed).mainRows.map((row, index) => (
          <ProcessTreeRow
            key={row.key}
            row={row}
            variant="inline"
            index={index}
            menuOpen={menu === row.key}
            onToggleMenu={(key) => setMenu(menu === key ? null : key)}
            onToggleChildren={toggle}
            onRequestTerminate={(target, scope) => setAsked(`${scope} ${target.pid}`)}
          />
        ))}
      </ul>
      <p className="text-sm text-muted-foreground">{asked}</p>
    </div>
  )
}
