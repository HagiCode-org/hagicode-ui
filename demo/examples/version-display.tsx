import { useState } from 'react'
import { GamifiedVersionDisplay, PlainVersionDisplay } from '@hagicode/ui/version-display'

export default function Example() {
  const [intensity, setIntensity] = useState(3)
  return (
    <div className="flex flex-wrap items-center gap-6">
      <PlainVersionDisplay version="v1.4.0" />
      <PlainVersionDisplay version="v1.4.0" onClick={() => undefined} className="rounded-lg border border-border px-3 py-1.5" />
      <GamifiedVersionDisplay
        version="v1.4.0"
        latestVersion="v1.5.0"
        intensity={intensity}
        urgencyMessage={intensity >= 4 ? 'Waiting for more than a week.' : undefined}
        onClick={() => setIntensity((value) => (value % 5) + 1)}
        className="rounded-lg px-4 py-2"
      />
      <span className="text-xs text-muted-foreground">Intensity {intensity}. Press the chip to raise it.</span>
    </div>
  )
}
