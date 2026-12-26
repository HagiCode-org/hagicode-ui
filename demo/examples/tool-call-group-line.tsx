import { ToolCallGroupLine, ToolCallOverflowNote } from '@hagicode/ui/conversation/tool-call-group-line'
import { SquareTerminal } from 'lucide-react'
import { useState } from 'react'

export default function Example() {
  const [expanded, setExpanded] = useState(false)

  return (
    <div className="@container w-full max-w-md border-l border-border/60 pl-1">
      <ToolCallGroupLine
        count={12}
        failedCount={1}
        runningCount={1}
        expanded={expanded}
        onToggle={() => setExpanded(!expanded)}
        current={{ glyph: <SquareTerminal className="size-3 shrink-0 text-muted-foreground" />, name: 'Bash', target: 'pnpm run demo:build' }}
      />
      {expanded ? <ToolCallOverflowNote count={12} visibleCount={5} onViewAll={() => undefined} /> : null}
    </div>
  )
}
