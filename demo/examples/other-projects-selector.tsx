import { OtherProjectCard, OtherProjectRepository, OtherProjectRow } from '@hagicode/ui/other-project-row'
import { OtherProjectsSelector } from '@hagicode/ui/other-projects-selector'
import type { RepositoryAccess } from '@hagicode/ui/repository-scope'
import { RepositoryRow } from '@hagicode/ui/repository-row'
import { Boxes, FolderGit2 } from 'lucide-react'
import { useState } from 'react'

const repositories = [
  { name: 'api', path: 'repos/api', tags: ['backend'] },
  { name: 'app', path: 'repos/app', tags: ['mobile'] },
]

export default function Example() {
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState(true)
  const [access, setAccess] = useState<Record<string, RepositoryAccess | null>>({})
  const [whole, setWhole] = useState<RepositoryAccess | null>('read')
  const visible = repositories.filter((repository) => repository.name.includes(query.trim().toLowerCase()))
  const setAll = (next: RepositoryAccess | null) => setAccess(Object.fromEntries(visible.map((repository) => [repository.path, next])))

  return (
    <div className="flex w-full max-w-lg flex-col">
      <OtherProjectsSelector query={query} onQueryChange={setQuery} batchDisabled={query === '' || visible.length === 0} onBatch={setAll} tags={['backend', 'mobile']}>
        <OtherProjectRow
          projectId="shop"
          name="shop"
          path="~/repos/shop"
          icon={<FolderGit2 size={20} />}
          expanded={expanded}
          onToggleExpanded={() => setExpanded((value) => !value)}
          onScopeChange={setAll}
          canClear={Object.values(access).some(Boolean)}
          onRetry={() => {}}
          repositoryCount={repositories.length}
          visibleCount={visible.length}
        >
          {visible.map((repository) => (
            <OtherProjectRepository key={repository.path} path={repository.path} access={access[repository.path] ?? null}>
              <RepositoryRow
                repository={repository}
                access={access[repository.path] ?? null}
                onAccessChange={(next) => setAccess((current) => ({ ...current, [repository.path]: next }))}
                icon={<Boxes size={20} />}
              />
            </OtherProjectRepository>
          ))}
        </OtherProjectRow>
        <OtherProjectCard projectId="blog" name="blog" icon={<FolderGit2 size={24} />} access={whole} onAccessChange={setWhole} />
      </OtherProjectsSelector>
    </div>
  )
}
