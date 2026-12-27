import { useState } from 'react'
import { OptionToggle } from '@hagicode/ui/option-toggle'

export default function Example() {
  const [view, setView] = useState<'unified' | 'split'>('unified')
  return <OptionToggle label="Diff view" options={['unified', 'split']} value={view} optionLabel={(option) => (option === 'unified' ? 'Unified' : 'Split')} onChange={setView} />
}
