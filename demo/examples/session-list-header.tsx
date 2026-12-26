import { Button } from '@hagicode/ui/button'
import { SessionListHeader } from '@hagicode/ui/session-list-header'
import { Plus } from 'lucide-react'
import { useState } from 'react'

export default function Example() {
  const [done, setDone] = useState(3)

  return (
    <div className="w-full">
      <SessionListHeader title="Sessions" isBoard summaryKey={String(done)} summary={<span className="self-center text-xs">{done} done today</span>} onCollapse={() => {}}>
        <Button size="icon-sm" variant="outline" aria-label="New session" onClick={() => setDone((value) => value + 1)}>
          <Plus />
        </Button>
      </SessionListHeader>
    </div>
  )
}
