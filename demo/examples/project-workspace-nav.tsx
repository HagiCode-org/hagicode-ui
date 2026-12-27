import { ProjectWorkspaceNav } from '@hagicode/ui/project-workspace-nav'
import { FileText, GitBranch, Info } from 'lucide-react'
import { useState } from 'react'

const items = [
  { value: 'details', label: 'Details', icon: Info },
  { value: 'openspec', label: 'OpenSpec', icon: FileText },
  { value: 'git', label: 'Git', icon: GitBranch },
]

export default function Example() {
  const [opened, setOpened] = useState('details')

  return (
    <div className="flex w-full max-w-xs flex-col gap-2">
      <ProjectWorkspaceNav items={items} onSelect={setOpened} />
      <p className="text-xs text-muted-foreground">Opened: {opened}</p>
    </div>
  )
}
