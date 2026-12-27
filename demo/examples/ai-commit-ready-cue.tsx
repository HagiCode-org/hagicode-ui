import { useState } from 'react'
import { useAiCommitReadyCueKey } from '@hagicode/ui/ai-commit-ready-cue'
import { Button } from '@hagicode/ui/button'

export default function Example() {
  const [available, setAvailable] = useState(false)
  const cue = useAiCommitReadyCueKey(available, 'web')
  return (
    <div className="flex items-center gap-4">
      <div className="ai-commit-highlight rounded-xl">
        {cue > 0 ? <span key={cue} aria-hidden="true" className="ai-commit-ready-cue" /> : null}
        <Button variant="outline" disabled={!available} className="relative">
          Commit
        </Button>
      </div>
      <Button size="sm" variant="secondary" onClick={() => setAvailable((value) => !value)}>
        {available ? 'Clear changes' : 'Make a change'}
      </Button>
    </div>
  )
}
