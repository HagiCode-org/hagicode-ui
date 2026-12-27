import { useState } from 'react'
import { Button } from '@hagicode/ui/button'
import { SuperCommitRunStrip, type SuperCommitRunStage } from '@hagicode/ui/super-commit-run-strip'

const stages: SuperCommitRunStage[] = ['repositories', 'checking', 'launching', 'noChanges', 'failed']

export default function Example() {
  const [stage, setStage] = useState<SuperCommitRunStage | null>('checking')
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {stages.map((item) => (
          <Button key={item} size="xs" variant="outline" onClick={() => setStage(item)}>
            {item}
          </Button>
        ))}
      </div>
      {stage && <SuperCommitRunStrip stage={stage} repositoryLabel="web" onDismissed={() => setStage(null)} />}
    </div>
  )
}
