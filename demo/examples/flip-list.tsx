import { useState } from 'react'
import { Button } from '@hagicode/ui/button'
import { FlipList } from '@hagicode/ui/flip-list'

export default function Example() {
  const [keys, setKeys] = useState(['Build', 'Test', 'Release'])
  return (
    <div className="grid w-full max-w-xs gap-3">
      <FlipList keys={keys} className="grid gap-1">
        {keys.map((key) => (
          <div key={key} data-flip-key={key} className="relative rounded-md border bg-card px-3 py-2 text-sm">
            {key}
          </div>
        ))}
      </FlipList>
      <Button variant="outline" onClick={() => setKeys([...keys.slice(1), keys[0]!])}>
        Rotate
      </Button>
    </div>
  )
}
