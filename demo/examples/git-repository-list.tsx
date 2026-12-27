import { useState } from 'react'
import { GitRepositoryList } from '@hagicode/ui/git-repository-list'
import { RepositoryChangeMarker } from '@hagicode/ui/repository-change-marker'
import { getRepositorySyncSummary } from '@hagicode/ui/repository-status'

const repositories = [
  { name: 'web', branch: 'main', syncState: 'ahead' as const, aheadCount: 2, dirty: true },
  { name: 'docs', branch: 'main', syncState: 'synced' as const, aheadCount: 0, dirty: false },
  { name: 'cli', branch: 'feature/login', syncState: 'behind' as const, aheadCount: 0, dirty: false },
]

export default function Example() {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState('web')
  const [selected, setSelected] = useState<string[]>([])
  const shown = repositories.filter((repository) => repository.name.includes(query))
  return (
    <div className="flex h-96 w-full max-w-sm">
      <GitRepositoryList
        repositories={shown.map((repository) => {
          const state = { hasUncommittedChanges: repository.dirty, aheadCount: repository.aheadCount, behindCount: 1, syncState: repository.syncState, trackingBranch: 'origin/main' }
          return {
            path: repository.name,
            name: repository.name,
            label: repository.name,
            branch: repository.branch,
            sync: getRepositorySyncSummary(state),
            aheadCount: repository.aheadCount,
            behindCount: 1,
            marker: <RepositoryChangeMarker changed={repository.dirty} variant="dot" />,
            active: active === repository.name,
            selected: selected.includes(repository.name),
          }
        })}
        totalCount={repositories.length}
        changedCount={1}
        selectedCount={selected.length}
        searchQuery={query}
        onSearchQueryChange={setQuery}
        onSelect={setActive}
        onToggleSelection={(path) => setSelected((paths) => (paths.includes(path) ? paths.filter((item) => item !== path) : [...paths, path]))}
        onSelectChanged={() => setSelected(['web'])}
        onClearSelection={() => setSelected([])}
        onSelectAll={() => setSelected(repositories.map((repository) => repository.name))}
        onRefresh={() => undefined}
      />
    </div>
  )
}
