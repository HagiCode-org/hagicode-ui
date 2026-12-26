import type { RepositoryAccess } from '@hagicode/ui/repository-scope'
import { RepositoryRow } from '@hagicode/ui/repository-row'
import { Boxes } from 'lucide-react'
import { useState } from 'react'

const repositories = [
  { name: 'web', code: 'W', path: 'repos/web', tags: ['frontend', 'react', 'vite'] },
  { name: 'core', path: 'repos/core', tags: ['backend'] },
]

export default function Example() {
  const [access, setAccess] = useState<Record<string, RepositoryAccess | null>>({ 'repos/web': 'write' })

  return (
    <div className="flex w-full max-w-lg flex-col gap-1">
      {repositories.map((repository) => (
        <RepositoryRow
          key={repository.path}
          repository={repository}
          access={access[repository.path] ?? null}
          onAccessChange={(next) => setAccess((current) => ({ ...current, [repository.path]: next }))}
          icon={<Boxes size={20} aria-hidden="true" />}
        />
      ))}
    </div>
  )
}
