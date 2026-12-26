import { useState } from 'react'
import { Button } from '@hagicode/ui/button'
import { RunningBorderHighlight } from '@hagicode/ui/running-border-highlight'

export default function Example() {
  const [running, setRunning] = useState(true)
  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-3">
      <RunningBorderHighlight isActive={running} className="w-full overflow-hidden rounded-lg">
        <div className="px-3 py-2 text-sm">{running ? 'Refactor the parser (running)' : 'Refactor the parser'}</div>
      </RunningBorderHighlight>
      <Button size="sm" variant="outline" onClick={() => setRunning((value) => !value)}>
        {running ? 'Stop' : 'Run'}
      </Button>
    </div>
  )
}
