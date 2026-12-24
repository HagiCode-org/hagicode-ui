import { useState } from 'react'
import { FieldsetCard } from '@hagicode/ui/fieldset-card'
import { SelectField } from '@hagicode/ui/select-field'
import { TextField } from '@hagicode/ui/text-field'

export default function Example() {
  const [every, setEvery] = useState('30')
  const [label, setLabel] = useState('Morning check')
  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <FieldsetCard title="Firing">
        <SelectField id="demo-fieldset-every" label="Every" value={every} onChange={setEvery}>
          <option value="15">15 minutes</option>
          <option value="30">30 minutes</option>
          <option value="60">1 hour</option>
        </SelectField>
        <TextField id="demo-fieldset-label" label="Label" value={label} onChange={setLabel} />
      </FieldsetCard>
    </div>
  )
}
