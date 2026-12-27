import { useState } from 'react'
import { Button } from '@hagicode/ui/button'
import { CommitExclusionsDrawer } from '@hagicode/ui/commit-exclusions-drawer'

export default function Example() {
  const [open, setOpen] = useState(false)
  const [excluded, setExcluded] = useState<string[]>(['/repos'])
  const repositories = ['/repos', '/repos/web', '/repos/docs'].map((path) => ({
    path,
    name: path.split('/').pop()!,
    label: path === '/repos' ? 'Main repository' : path.split('/').pop()!,
    isMain: path === '/repos',
    excluded: excluded.includes(path),
  }))
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Excluded: {excluded.length}
      </Button>
      <CommitExclusionsDrawer
        open={open}
        onOpenChange={setOpen}
        repositories={repositories}
        notes={['The choice is kept in this browser.']}
        onToggle={(path, next) => setExcluded((paths) => (next ? [...paths, path] : paths.filter((item) => item !== path)))}
      />
    </>
  )
}
