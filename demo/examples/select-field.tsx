import { useState } from 'react'
import { SelectField } from '@hagicode/ui/select-field'

export default function Example() {
  const [zone, setZone] = useState('UTC')
  return (
    <div className="w-full max-w-sm">
      <SelectField id="demo-select-field-zone" label="Time zone" value={zone} onChange={setZone}>
        <option value="UTC">UTC</option>
        <option value="Asia/Shanghai">Asia/Shanghai</option>
        <option value="America/New_York">America/New_York</option>
      </SelectField>
    </div>
  )
}
