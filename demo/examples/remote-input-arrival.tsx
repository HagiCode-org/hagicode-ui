import { useState } from 'react'
import { RemoteInputArrival, useRemoteArrivalVisible } from '@hagicode/ui/remote-input-arrival'
import { Button } from '@hagicode/ui/button'

export default function Example() {
  const [arrival, setArrival] = useState(0)
  const visible = useRemoteArrivalVisible(arrival)

  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-3">
      <div className="relative w-full">
        <div className="rounded-lg border px-3 py-6 text-sm text-muted-foreground">Text from the phone lands here</div>
        {visible ? <RemoteInputArrival key={arrival} /> : null}
      </div>
      <Button size="sm" variant="outline" onClick={() => setArrival(arrival + 1)}>
        Receive text
      </Button>
    </div>
  )
}
