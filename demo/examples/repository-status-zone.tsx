import { RepositoryStatusIndicator, RepositoryStatusUnavailable } from '@hagicode/ui/repository-status-indicator'
import { RepositoryStatusZone, type RepositoryStatusZoneRow } from '@hagicode/ui/repository-status-zone'
import { Boxes } from 'lucide-react'
import { useState } from 'react'

const repositories = [
  { name: 'web', branch: 'main', dirty: true },
  { name: 'core', branch: 'feature/queue', dirty: false },
  { name: 'docs', branch: 'main', dirty: false },
]

export default function Example() {
  const [hovered, setHovered] = useState<string | null>(null)

  const rows: RepositoryStatusZoneRow[] = repositories.map((repository) => ({
    key: repository.name,
    name: repository.name,
    label: repository.name,
    branch: repository.branch,
    status: <RepositoryStatusIndicator hasUncommittedChanges={repository.dirty} syncState="synced" className="shrink-0" />,
    icon: <Boxes size={16} aria-hidden="true" className="shrink-0" />,
    highlighted: hovered === repository.name,
    onEnter: () => setHovered(repository.name),
    onLeave: () => setHovered(null),
    onDoubleClick: () => new Promise((resolve) => setTimeout(() => resolve('submitted'), 900)),
  }))

  return (
    <div className="w-full max-w-md">
      <RepositoryStatusZone
        mainRow={{ key: 'main-repo', name: 'main-repo', label: 'main-repo', branch: 'main', status: <RepositoryStatusIndicator hasUncommittedChanges={false} syncState="ahead" aheadCount={2} className="shrink-0" /> }}
        rows={rows}
        visibleRows={rows.slice(0, 2)}
        onRefresh={() => {}}
        emptyState={<RepositoryStatusUnavailable className="text-xs text-center" />}
      />
    </div>
  )
}
