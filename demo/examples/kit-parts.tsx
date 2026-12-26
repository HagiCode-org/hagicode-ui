import { Button } from '@hagicode/ui/button'
import { KitEffects, KitFrame, KitGlobalMarker, KitPowerBar, KitSlotMeter } from '@hagicode/ui/kit-parts'
import { useState } from 'react'

const skills = [
  { id: 'review', name: 'Code review', active: true },
  { id: 'test', name: 'Test runner', active: false },
  { id: 'docs', name: 'Doc writer', active: true },
]

export default function Example() {
  const [used, setUsed] = useState(3)

  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex items-center gap-4">
        <KitFrame name="Core Kit" state="core" />
        <KitFrame name="Frontend" state="equipped" slot={1} />
        <KitFrame name="Backend" state="available" />
        <KitFrame name="Release" state="equipped" size="lg" slot={2} />
        <KitGlobalMarker />
      </div>
      <KitSlotMeter used={used} />
      <Button type="button" size="sm" variant="outline" onClick={() => setUsed((value) => (value + 1) % 11)}>
        Fill a slot
      </Button>
      <KitPowerBar active={2} total={skills.length} />
      <div className="w-56">
        <KitEffects skills={skills} total={skills.length} />
        <KitEffects skills={skills} total={skills.length} variant="inline" />
      </div>
    </div>
  )
}
