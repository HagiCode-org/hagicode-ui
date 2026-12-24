import { useState } from 'react'
import { TextField } from '@hagicode/ui/text-field'

export default function Example() {
  const [name, setName] = useState('Nightly review')
  return (
    <div className="w-full max-w-sm">
      <TextField
        id="demo-text-field-name"
        label="Name"
        value={name}
        onChange={setName}
        placeholder="Name this run"
        hint="Shown in the list."
        error={name.length > 20 ? 'Use at most 20 characters.' : undefined}
      />
    </div>
  )
}
