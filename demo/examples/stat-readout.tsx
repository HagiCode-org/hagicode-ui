import { useState } from 'react'
import { Activity } from 'lucide-react'
import { Button } from '@hagicode/ui/button'
import { StatReadout, type StatDelta } from '@hagicode/ui/stat-readout'

export default function Example() {
  const [value, setValue] = useState(4)
  const [delta, setDelta] = useState<StatDelta | null>(null)
  const add = () => {
    setValue(value + 1)
    setDelta({ id: value, amount: 1 })
  }
  return (
    <div className="grid w-full max-w-xs gap-3">
      <div className="relative rounded-lg border p-3">
        <StatReadout
          size="M"
          icon={Activity}
          label="Sessions"
          figure={value}
          caption="running now"
          delta={{ delta, text: (amount) => `+${amount}` }}
          gauge={{ ratio: value / 10, label: 'Sessions of ten' }}
        />
      </div>
      <Button variant="outline" onClick={add}>
        Add one
      </Button>
    </div>
  )
}
