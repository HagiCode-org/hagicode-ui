import { ToolTally } from '@hagicode/ui/conversation/tool-tally'

export default function Example() {
  return (
    <div className="grid w-full max-w-xs gap-3">
      <ToolTally summary={{ count: 7, statusDistribution: { completed: 7, failed: 0, running: 0 } }} placement="row" />
      <ToolTally summary={{ count: 24, statusDistribution: { completed: 20, failed: 2, running: 2 } }} placement="row" />
    </div>
  )
}
