import { RepositoryStatusIndicator, RepositoryStatusUnavailable } from '@hagicode/ui/repository-status-indicator'

export default function Example() {
  return (
    <div className="flex flex-col items-start gap-2">
      <RepositoryStatusIndicator hasUncommittedChanges={false} syncState="synced" trackingBranch="origin/main" showLabels />
      <RepositoryStatusIndicator hasUncommittedChanges syncState="ahead" aheadCount={2} showLabels />
      <RepositoryStatusIndicator hasUncommittedChanges syncState="diverged" aheadCount={1} behindCount={3} showLabels />
      <RepositoryStatusIndicator hasUncommittedChanges={false} syncState="no_upstream" showLabels />
      {/* The compact form, for list rows. */}
      <RepositoryStatusIndicator hasUncommittedChanges syncState="behind" behindCount={4} />
      <RepositoryStatusUnavailable className="text-xs text-muted-foreground" />
    </div>
  )
}
