import { GitRepoList } from '@hagicode/ui/git-repo-list'
import { useState } from 'react'

const repositories = [
  { name: 'web', path: '/work/web', relativePath: 'web' },
  { name: 'core', path: '/work/services/core', relativePath: 'services/core' },
]

export default function Example() {
  const [selected, setSelected] = useState(new Set(['/work/web']))

  return <GitRepoList className="w-full max-w-md" repositories={repositories} selectedPaths={selected} onSelectionChange={setSelected} />
}
