import { ProjectCard } from '@hagicode/ui/project-card'
import { ProjectCardMeta } from '@hagicode/ui/project-card-meta'
import { ProjectRunningIndicator } from '@hagicode/ui/project-running-indicator'
import { RepositoryStatusIndicator } from '@hagicode/ui/repository-status-indicator'
import { useState } from 'react'

const projects = [
  { name: 'orbit-notes', color: '#2563eb', running: 2 },
  { name: 'ledger-api', color: '#d97706', running: 0 },
]

export default function Example() {
  const [selected, setSelected] = useState('orbit-notes')

  return (
    <div className="flex w-full max-w-md items-start gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {projects.map((project) => (
          <ProjectCard
            key={project.name}
            name={project.name}
            color={project.color}
            mark={project.name.slice(0, 2).toUpperCase()}
            isSelected={selected === project.name}
            onClick={() => setSelected(project.name)}
            indicator={<ProjectRunningIndicator count={project.running} variant="inline" />}
            meta={<ProjectCardMeta status={<RepositoryStatusIndicator hasUncommittedChanges={project.running > 0} />} subRepositories={{ uncommitted: 1, total: 3, label: 'Sub', ariaLabel: '1 of 3 sub-repositories changed' }} />}
          />
        ))}
      </div>
      <div className="flex flex-col gap-3">
        {projects.map((project) => (
          <ProjectCard
            key={project.name}
            variant="avatar"
            name={project.name}
            color={project.color}
            mark={project.name.slice(0, 2).toUpperCase()}
            isSelected={selected === project.name}
            onClick={() => setSelected(project.name)}
            indicator={<ProjectRunningIndicator count={project.running} variant="badge" />}
          />
        ))}
      </div>
    </div>
  )
}
