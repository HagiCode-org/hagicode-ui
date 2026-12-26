import { useState } from 'react'
import { Input } from '@hagicode/ui/input'
import { useComposedInput } from '@hagicode/ui/use-composed-input'

export default function Example() {
  const { isComposing, handleCompositionStart, handleCompositionEnd } = useComposedInput()
  const [value, setValue] = useState('')
  return (
    <div className="grid w-full max-w-xs gap-2">
      <Input value={value} onChange={(event) => setValue(event.target.value)} onCompositionStart={handleCompositionStart} onCompositionEnd={handleCompositionEnd} placeholder="Type with an input method" />
      <span className="text-sm text-muted-foreground">{isComposing ? 'Composing…' : 'Idle'}</span>
    </div>
  )
}
