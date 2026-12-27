import { useState } from 'react'
import { AgentTypeFilterBar } from '@hagicode/ui/agent-type-filter-bar'

const options = [
  { key: 'claude', label: 'Claude Code' },
  { key: 'codex', label: 'Codex' },
  { key: 'copilot', label: 'GitHub Copilot' },
  { key: 'opencode', label: 'OpenCode' },
  { key: 'gemini', label: 'Gemini CLI' },
]

export default function Example() {
  const [selected, setSelected] = useState<string[]>(['codex'])
  return (
    <div className="flex w-72 max-w-full flex-col gap-3">
      <AgentTypeFilterBar options={options} selectedKeys={selected} onToggle={(key, active) => setSelected((keys) => (active ? [...keys, key] : keys.filter((item) => item !== key)))} />
      <AgentTypeFilterBar options={[]} selectedKeys={[]} onToggle={() => undefined} isLoading ariaLabel="Loading agent types" testIdPrefix="loading-filter" />
    </div>
  )
}
