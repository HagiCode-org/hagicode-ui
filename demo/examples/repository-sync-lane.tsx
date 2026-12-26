import { RepositorySyncLane } from '@hagicode/ui/repository-sync-lane'

export default function Example() {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <RepositorySyncLane repository={{ branch: 'main', trackingBranch: 'origin/main', syncState: 'diverged', aheadCount: 2, behindCount: 5, hasUncommittedChanges: true }} />
      <RepositorySyncLane repository={{ branch: 'feature/lane', syncState: 'no_upstream' }} />
    </div>
  )
}
