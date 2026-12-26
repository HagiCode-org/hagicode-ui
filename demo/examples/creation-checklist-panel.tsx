import { CreationChecklistPanel } from '@hagicode/ui/creation-checklist-panel'
import { FileText, FolderOpen } from 'lucide-react'
import { useState } from 'react'

export default function Example() {
  const [described, setDescribed] = useState(false)

  return (
    <div className="w-full max-w-md space-y-3">
      <CreationChecklistPanel
        className="h-12"
        items={[
          { id: 'project', label: 'Project', done: true, icon: FolderOpen },
          { id: 'description', label: 'Description', done: described, icon: FileText },
        ]}
      />
      <button type="button" className="text-sm underline" onClick={() => setDescribed(!described)}>
        Toggle the description
      </button>
    </div>
  )
}
