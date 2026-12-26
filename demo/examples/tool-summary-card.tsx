import { SquareTerminal } from 'lucide-react'
import { ToolSummaryCard } from '@hagicode/ui/conversation/tool-summary-card'

export default function Example() {
  return (
    <div className="w-full max-w-sm">
      <ToolSummaryCard
        icon={<SquareTerminal className="size-4" />}
        iconColor="var(--primary)"
        title="Shell"
        summary={'pnpm test\n274 passed'}
        time={{ display: '12:04', full: '2026-01-01 12:04' }}
        hint="Open details"
        tone={{ container: 'bg-card', meta: 'text-muted-foreground' }}
      />
    </div>
  )
}
