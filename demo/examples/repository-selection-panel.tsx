import { RepositoryCard } from '@hagicode/ui/repository-card'
import type { RepositoryAccess } from '@hagicode/ui/repository-scope'
import { RepositorySelectionPanel, type RepositorySelectionEntry } from '@hagicode/ui/repository-selection-panel'
import { Boxes } from 'lucide-react'
import { useState } from 'react'

const repositories = [
  { name: 'main-repo', displayName: 'workspace', path: '.' },
  { name: 'web', path: 'repos/web', tags: ['frontend'] },
  { name: 'core', path: 'repos/core', tags: ['backend'] },
  { name: 'cli', path: 'repos/cli', tags: ['tool'] },
  { name: 'docs', path: 'repos/docs', tags: ['site'], collapseToMore: true },
]

export default function Example() {
  const [selected, setSelected] = useState<RepositorySelectionEntry[]>([])
  const [all, setAll] = useState<RepositoryAccess | null>(null)

  return (
    <div className="flex h-[28rem] w-full max-w-md flex-col">
      <RepositorySelectionPanel
        scopeKey="demo"
        repositories={repositories}
        selectedRepositories={selected}
        allSelection={all}
        onAllSelectionChange={(next) => {
          setAll(next)
          if (next) setSelected([])
        }}
        onSelect={(repository, accessType) => setSelected((current) => [...current.filter((item) => item.path !== repository.path), { path: repository.path, accessType }])}
        onDeselect={(repository) => setSelected((current) => current.filter((item) => item.path !== repository.path))}
        latestSlotCount={2}
        latestPaths={['repos/core']}
        filterRepositories={(list, query) => list.filter((repository) => [repository.name, repository.path, ...(repository.tags ?? [])].join(' ').toLowerCase().includes(query))}
        renderCoveredIcon={() => <Boxes size={24} />}
        renderRepository={(repository, props) => <RepositoryCard repository={repository} icon={<Boxes size={20} />} {...props} />}
      />
    </div>
  )
}
