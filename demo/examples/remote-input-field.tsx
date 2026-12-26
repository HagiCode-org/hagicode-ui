import { useState } from 'react'
import { RemoteInputField, type RemoteInputState } from '@hagicode/ui/remote-input-field'
import { Button } from '@hagicode/ui/button'
import { Textarea } from '@hagicode/ui/textarea'

export default function Example() {
  const [value, setValue] = useState('')
  const [state, setState] = useState<RemoteInputState>('idle')
  const [arrival, setArrival] = useState(0)

  return (
    <div className="flex w-full max-w-sm flex-col items-start gap-3">
      <RemoteInputField
        value={value}
        state={state}
        onToggle={() => setState(state === 'idle' ? 'auto-listening' : 'idle')}
        openPageHref="#remote-input"
        arrival={arrival}
      >
        {(field) => <Textarea {...field} value={value} onChange={(event) => setValue(event.target.value)} placeholder="Type a message" />}
      </RemoteInputField>
      <Button
        size="sm"
        variant="outline"
        disabled={state === 'idle'}
        onClick={() => {
          setValue(`${value}Hello from the phone. `)
          setArrival(arrival + 1)
        }}
      >
        Receive text
      </Button>
    </div>
  )
}
