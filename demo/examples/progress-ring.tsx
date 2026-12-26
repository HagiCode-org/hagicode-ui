import { useState } from 'react'
import { Button } from '@hagicode/ui/button'
import { ProgressRing } from '@hagicode/ui/progress-ring'

export default function Example() {
  const [done, setDone] = useState(1)
  return (
    <div className="flex items-center gap-4">
      <ProgressRing done={done} total={4} size="lg" />
      <ProgressRing done={done} total={4} />
      <span className="text-sm tabular-nums">{done} / 4</span>
      <Button variant="outline" onClick={() => setDone((value) => (value + 1) % 5)}>
        Advance
      </Button>
    </div>
  )
}
