import { SettingsCard } from '@hagicode/ui/settings-card'
import { SettingsRow, SettingsToggleRow } from '@hagicode/ui/settings-row'
import { Button } from '@hagicode/ui/button'
import { useState } from 'react'

export default function Example() {
  const [sound, setSound] = useState(true)
  return (
    <SettingsCard title="Notifications" help="Applies to this device only." density="compact" className="w-full">
      <SettingsToggleRow id="demo-sound" label="Play a sound" hint={sound ? 'A sound plays when a run ends.' : 'Runs end silently.'} checked={sound} onCheckedChange={setSound} />
      <SettingsRow
        label="Test"
        control={
          <Button variant="outline" size="sm">
            Send
          </Button>
        }
      />
    </SettingsCard>
  )
}
