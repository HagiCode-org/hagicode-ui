import { Button } from '@hagicode/ui/button'
import { ViewStandbyGate } from '@hagicode/ui/view-standby'
import { useState } from 'react'

export default function Example() {
  const [loading, setLoading] = useState(true)

  return (
    <div className="flex flex-col items-start gap-3">
      <Button variant="outline" size="sm" onClick={() => setLoading((value) => !value)}>
        {loading ? 'Finish loading' : 'Load again'}
      </Button>
      <div className="flex min-h-24 w-full items-center justify-center">
        <ViewStandbyGate loading={loading} label="Loading sessions">
          {() => <p className="text-sm">Sessions are ready.</p>}
        </ViewStandbyGate>
      </div>
    </div>
  )
}
