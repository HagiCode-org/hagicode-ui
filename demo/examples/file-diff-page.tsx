import { useState } from 'react'
import { FileDiffHeader, FileDiffStateMessage } from '@hagicode/ui/file-diff-page'
import { OptionToggle } from '@hagicode/ui/option-toggle'

export default function Example() {
  const [scope, setScope] = useState<'changes' | 'full'>('changes')
  return (
    <div className="flex w-full flex-col gap-4 text-sm">
      <FileDiffHeader title="src/components/app.tsx" status="Modified" totals={{ added: '+12', removed: '-4', note: 'compared with HEAD' }}>
        <OptionToggle label="Scope" options={['changes', 'full']} value={scope} optionLabel={(option) => (option === 'changes' ? 'Changes' : 'Full file')} onChange={setScope} />
      </FileDiffHeader>
      <FileDiffStateMessage message="The file could not be read." detail="The request timed out." onRetry={() => undefined} />
    </div>
  )
}
