import { captureRosterTransfer, playRosterTransfer, ROSTER_CARD_ATTR, ROSTER_ZONE_ATTR, type RosterTransfer, type RosterZone } from '@hagicode/ui/hero-roster-motion'
import { useLayoutEffect, useRef, useState } from 'react'

const zones: { id: RosterZone; title: string }[] = [
  { id: 'assigned', title: 'Lineup' },
  { id: 'available', title: 'Pool' },
]

export default function Example() {
  const root = useRef<HTMLDivElement>(null)
  const transfer = useRef<RosterTransfer | null>(null)
  const [assigned, setAssigned] = useState<string[]>(['Aya'])

  const move = (name: string, to: RosterZone) => {
    transfer.current = captureRosterTransfer(root.current, name, to)
    setAssigned((current) => (to === 'assigned' ? [...current, name] : current.filter((item) => item !== name)))
  }

  useLayoutEffect(() => {
    if (!root.current || !transfer.current) return
    const cleanup = playRosterTransfer(root.current, transfer.current, () => undefined)
    transfer.current = null
    return cleanup
  }, [assigned])

  return (
    <div ref={root} className="grid w-full max-w-xs grid-cols-2 gap-2">
      {zones.map((zone) => (
        <div key={zone.id} className="space-y-2 rounded-lg border border-border/60 p-2">
          <p className="text-xs text-muted-foreground">{zone.title}</p>
          {['Aya', 'Ren', 'Kai']
            .filter((name) => assigned.includes(name) === (zone.id === 'assigned'))
            .map((name) => (
              <button
                key={name}
                type="button"
                {...{ [ROSTER_CARD_ATTR]: name, [ROSTER_ZONE_ATTR]: zone.id }}
                className="block w-full rounded-md border border-border bg-background px-2 py-1 text-sm"
                onClick={() => move(name, zone.id === 'assigned' ? 'available' : 'assigned')}
              >
                {name}
              </button>
            ))}
        </div>
      ))}
    </div>
  )
}
