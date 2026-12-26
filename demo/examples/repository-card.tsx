import { RepositoryCard } from '@hagicode/ui/repository-card'
import type { RepositoryAccess } from '@hagicode/ui/repository-scope'
import { Boxes, Globe } from 'lucide-react'
import { useState } from 'react'

const repositories = [
  { name: 'web', code: 'W', path: 'repos/web', tags: ['frontend', 'react'] },
  { name: 'core', displayName: 'Core service', path: 'repos/core', tags: ['backend'] },
]

export default function Example() {
  const [access, setAccess] = useState<Record<string, RepositoryAccess | null>>({ 'repos/core': 'read' })

  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-2">
      {repositories.map((repository, index) => (
        <RepositoryCard
          key={repository.path}
          repository={repository}
          access={access[repository.path] ?? null}
          onAccessChange={(next) => setAccess((current) => ({ ...current, [repository.path]: next }))}
          showActionHints={index === 0}
          renderAvatar={(accessStyle) => (index === 0 ? <Globe size={28} style={accessStyle} /> : <Boxes size={28} style={accessStyle} />)}
        />
      ))}
    </div>
  )
}
