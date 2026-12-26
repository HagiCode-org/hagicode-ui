import { useState } from 'react'
import { ProjectListHeader } from '@hagicode/ui/project-list-header'

export default function Example() {
  const [last, setLast] = useState('')
  return (
    <div className="w-full max-w-xs overflow-hidden rounded-lg border border-border">
      <ProjectListHeader onNewProject={() => setLast('New project')} onCollapse={() => setLast('Collapse')} />
      <p className="px-3 py-2 text-xs text-muted-foreground">{last || 'Press a button'}</p>
    </div>
  )
}
