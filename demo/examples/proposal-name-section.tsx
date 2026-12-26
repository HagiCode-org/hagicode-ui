import { useState } from 'react'
import { ProposalNameSection, type ProposalNameMode } from '@hagicode/ui/proposal-name-section'
import { Button } from '@hagicode/ui/button'

const MODES: ProposalNameMode[] = ['complete', 'waiting', 'warning', 'generation-failure', 'detecting']

export default function Example() {
  const [mode, setMode] = useState<ProposalNameMode>('warning')
  const [copied, setCopied] = useState(false)

  return (
    <div className="w-full max-w-2xl">
      <div className="mb-3 flex flex-wrap gap-2">
        {MODES.map((item) => (
          <Button key={item} size="sm" variant={item === mode ? 'default' : 'outline'} onClick={() => setMode(item)}>
            {item}
          </Button>
        ))}
      </div>
      <ProposalNameSection
        name="add-user-authentication"
        folderPath="/work/app/openspec/changes/add-user-authentication"
        mode={mode}
        filesMissing={mode === 'warning' || mode === 'waiting' || mode === 'generation-failure'}
        copied={copied}
        onCopy={() => setCopied(!copied)}
        onCorrect={() => setMode('complete')}
        onAIRepair={() => setMode('complete')}
      />
    </div>
  )
}
