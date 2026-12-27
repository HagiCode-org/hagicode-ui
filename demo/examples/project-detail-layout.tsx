import { ProjectDetailDescription, ProjectDetailFact, ProjectDetailFacts, ProjectDetailFlag, ProjectDetailHeader, ProjectDetailLayout, ProjectDetailSection, projectDetailCodeClassName } from '@hagicode/ui/project-detail-layout'
import { useState } from 'react'

export default function Example() {
  const [isEditing, setEditing] = useState(false)
  const [name, setName] = useState('orbit-notes')
  const [path, setPath] = useState('/work/orbit-notes')
  const [description, setDescription] = useState('Notes that sync between devices.')

  return (
    <div className="h-80 w-full rounded-lg border">
      <ProjectDetailLayout
        header={
          <ProjectDetailHeader
            isEditing={isEditing}
            name={name}
            path={path}
            onNameChange={setName}
            onPathChange={setPath}
            hasChanges
            isSaving={false}
            onEdit={() => setEditing(true)}
            onSave={() => setEditing(false)}
            onDiscard={() => setEditing(false)}
          />
        }
      >
        <ProjectDetailDescription title="Description" isEditing={isEditing} value={description} onChange={setDescription} onEdit={() => setEditing(true)} />
        <ProjectDetailSection title="Configuration">
          <ProjectDetailFacts>
            <ProjectDetailFact label="Version">
              <code className={projectDetailCodeClassName}>1.0</code>
            </ProjectDetailFact>
            <ProjectDetailFact label="Commit on archive">
              <ProjectDetailFlag enabled enabledLabel="Enabled" disabledLabel="Disabled" tooltip="Commits when a change is archived." />
            </ProjectDetailFact>
          </ProjectDetailFacts>
        </ProjectDetailSection>
      </ProjectDetailLayout>
    </div>
  )
}
