import { Button } from '@hagicode/ui/button'
import { LoadoutNotice, LoadoutPanelHeader, LoadoutSection, LoadoutSectionContext, StatusPip, useLanded, type LoadoutStationStatus } from '@hagicode/ui/loadout-panel-parts'
import { useState } from 'react'

const statuses: LoadoutStationStatus[] = ['ready', 'missing', 'attention', 'blocked', 'locked', 'empty']

export default function Example() {
  const [ready, setReady] = useState(false)
  const status: LoadoutStationStatus = ready ? 'ready' : 'missing'
  const landed = useLanded(status)

  return (
    <div className="flex w-full max-w-lg flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        {statuses.map((item) => (
          <span key={item} className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <StatusPip status={item} landed={false} label={item} />
            {item}
          </span>
        ))}
      </div>
      <LoadoutSectionContext value={{ status, statusLabel: ready ? 'Ready' : 'Missing', landed }}>
        <LoadoutPanelHeader
          title="Engine"
          help="The program that runs this agent."
          required
          actions={
            <Button type="button" size="sm" variant="outline" onClick={() => setReady((value) => !value)}>
              {ready ? 'Clear' : 'Equip'}
            </Button>
          }
        />
      </LoadoutSectionContext>
      <LoadoutNotice title="Pick an engine first" description="The model list depends on it." actionLabel="Go to engine" onAction={() => setReady(true)} />
      <LoadoutSection title="Parameters">
        <p className="text-sm">Sections inside a panel are separated by a rule.</p>
      </LoadoutSection>
    </div>
  )
}
