import { useState } from 'react'
import { GlobalViewCard } from '@hagicode/ui/global-view-card'

export default function Example() {
  const [active, setActive] = useState(true)
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <GlobalViewCard isActive={active} onClick={() => setActive((value) => !value)} />
      <GlobalViewCard isActive={!active} onClick={() => setActive((value) => !value)} title="All projects" description="Cadence across projects" />
    </div>
  )
}
