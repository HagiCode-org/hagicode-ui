import { ToolCallListDialog } from '@hagicode/ui/conversation/tool-call-list-dialog'
import { ToolSummaryCard } from '@hagicode/ui/conversation/tool-summary-card'
import { Button } from '@hagicode/ui/button'
import { useState } from 'react'

const CALLS = ['pnpm install', 'pnpm test', 'git status']

export default function Example() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        View all calls
      </Button>
      <ToolCallListDialog
        isOpen={open}
        onClose={() => setOpen(false)}
        items={CALLS.map((command) => ({
          id: command,
          label: `Bash ${command}`,
          card: <ToolSummaryCard icon="$" iconColor="var(--command-blue)" title="Bash" summary={command} time={{ display: '10:00', full: '10:00' }} compact onClick={() => setOpen(false)} />,
        }))}
      />
    </>
  )
}
