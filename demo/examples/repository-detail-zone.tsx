import { RepositoryDetailZone } from '@hagicode/ui/repository-detail-zone'
import { ExternalLink, GitBranch } from 'lucide-react'

export default function Example() {
  return (
    <RepositoryDetailZone
      variant="popover"
      repository={{
        title: <span className="truncate text-xs font-semibold">web</span>,
        path: 'repos/web',
        branch: 'main',
        dirty: true,
        dirtyLabel: 'dirty',
        syncLabel: 'Ahead',
        syncCountLabel: '2 ahead',
      }}
      actions={[
        { key: 'git', label: 'Open Git management', tone: 'info', icon: <GitBranch className="h-4 w-4" aria-hidden="true" />, onClick: () => {} },
        { key: 'open', label: 'Open repository', icon: <ExternalLink className="h-4 w-4" aria-hidden="true" />, onClick: () => {} },
      ]}
    />
  )
}
