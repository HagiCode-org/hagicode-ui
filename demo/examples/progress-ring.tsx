import { useState } from 'react'
import { Button } from '@hagicode/ui/button'
import { ProgressRing } from '@hagicode/ui/progress-ring'

export default function Example() {
  const [done, setDone] = useState(1)
  const label = `${done} of 4 tasks done`
  return (
    <div className="flex flex-wrap items-center gap-4">
      <ProgressRing done={done} total={4} size="lg" />
      <ProgressRing done={done} total={4} />
      {/* Alone in a row it names itself: a focusable progressbar with a tooltip. */}
      <ProgressRing done={done} total={4} label={label} tooltip={label} className="size-5" />
      <span className="text-sm tabular-nums">{done} / 4</span>
      <Button variant="outline" onClick={() => setDone((value) => (value + 1) % 5)}>
        Advance
      </Button>
    </div>
  )
}
