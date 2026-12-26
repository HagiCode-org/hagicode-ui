import { QueueTrigger } from '@hagicode/ui/conversation/queue-trigger'
import { useState } from 'react'

export default function Example() {
  const [count, setCount] = useState(3)

  return (
    <div className="flex items-center gap-3">
      <QueueTrigger count={count} label={`Queued ${count}`} />
      <button type="button" className="text-sm underline" onClick={() => setCount(count + 1)}>
        Add
      </button>
      <button type="button" className="text-sm underline" onClick={() => setCount(Math.max(count - 1, 0))}>
        Remove
      </button>
    </div>
  )
}
