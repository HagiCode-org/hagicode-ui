import '@hagicode/ui/agent-work.css'
import { AgentWorkList } from '@hagicode/ui/conversation/agent-work-list'
import type { AgentWorkItem } from '@hagicode/ui/conversation/agent-work-model'
import { useState } from 'react'

const ago = (seconds: number) => new Date(Date.now() - seconds * 1000).toISOString()

const ITEMS: AgentWorkItem[] = [
  { id: 'a', kind: 'subagent', status: 'running', title: 'Explore the repository', startedAt: ago(75), blocksCompletion: true },
  { id: 'b', kind: 'monitor', status: 'running', title: 'Wait for CI', startedAt: ago(30), deadlineAt: new Date(Date.now() + 600_000).toISOString(), blocksCompletion: false },
  { id: 'c', kind: 'subagent', status: 'completed', title: 'Summarize the changes', startedAt: ago(200), endedAt: ago(120), blocksCompletion: false },
]

export default function Example() {
  const [isExpanded, setExpanded] = useState(true)

  return (
    <div className="w-full max-w-md">
      <AgentWorkList items={ITEMS} isExpanded={isExpanded} onToggleExpand={() => setExpanded((value) => !value)} />
    </div>
  )
}
