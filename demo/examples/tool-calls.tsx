import { ToolDetailModal } from '@hagicode/ui/conversation/tool-detail-dialog'
import { ToolLedgerRow } from '@hagicode/ui/conversation/tool-ledger-row'
import type { ToolCall } from '@hagicode/ui/conversation/tool-types'
import { useState } from 'react'

const CALLS: ToolCall[] = [
  { id: '1', name: 'Read', kind: 'read', input: { path: 'src/index.ts' }, status: 'completed', output: { text: "export * from './button'\n", images: [] } },
  { id: '2', name: 'Bash', kind: 'shell', input: { command: 'pnpm test' }, status: 'running' },
  { id: '3', name: 'Edit', kind: 'edit', input: {}, fields: { path: 'README.md', oldText: 'a', newText: 'b\nc' }, status: 'failed', errorMessage: 'String to replace was not found.' },
]

export default function Example() {
  const [open, setOpen] = useState<ToolCall | null>(null)

  return (
    <div className="w-full max-w-md">
      {CALLS.map((call) => (
        <ToolLedgerRow key={call.id} tool={call} onOpenDetails={setOpen} />
      ))}
      <ToolDetailModal tool={open} isOpen={open !== null} onClose={() => setOpen(null)} />
    </div>
  )
}
