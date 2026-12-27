import { useState } from 'react'
import { GitRepositoryBriefPanel } from '@hagicode/ui/git-repository-brief'
import { RepositoryChangeMarker } from '@hagicode/ui/repository-change-marker'

export default function Example() {
  const [changed, setChanged] = useState(true)
  const [message, setMessage] = useState<string | null>(null)
  return (
    <div className="flex w-full max-w-xl">
      <GitRepositoryBriefPanel
        repository={{ path: '/repos/web', label: 'web', syncText: '2 ahead', marker: <RepositoryChangeMarker changed={changed} /> }}
        selectionText="Acting on web"
        hasStatus
        onRefresh={() => setChanged((value) => !value)}
        onRetry={() => undefined}
        aiCompose={{ onClick: () => setChanged(false), available: changed, needsChanges: !changed, alternate: { label: 'Commit right away', onSelect: () => setChanged(false) } }}
        onPush={() => setMessage('Pushed')}
        onPull={() => setMessage('Pulled')}
        onRebase={() => setMessage('Rebased')}
        openDetails={() => undefined}
        statusMessage={message ? { type: 'success', text: message } : null}
      >
        <p className="text-sm text-muted-foreground">The app draws the changed files here.</p>
      </GitRepositoryBriefPanel>
    </div>
  )
}
