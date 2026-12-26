import { OpenSpecDocumentFiles, OpenSpecDocumentPane, OpenSpecDocumentPreview } from '@hagicode/ui/openspec/openspec-document-pane'
import { DocumentMarkdown } from '@hagicode/ui/markdown/document-markdown'
import { useState } from 'react'

const FILES = [
  { relativePath: 'tasks.md', kind: 'tasks' as const },
  { relativePath: 'proposal.md', kind: 'proposal' as const },
  { relativePath: 'specs/queue/spec.md', kind: 'spec' as const },
]

export default function Example() {
  const [selected, setSelected] = useState('proposal.md')

  return (
    <div className="h-96 w-full">
      <OpenSpecDocumentPane>
        <OpenSpecDocumentFiles status="ready" files={FILES} selectedFile={selected} tasks={{ completed: 3, total: 5 }} onSelectFile={setSelected} onRetry={() => undefined}>
          <OpenSpecDocumentPreview status={selected === 'tasks.md' ? 'absent' : 'ready'} path={selected}>
            <DocumentMarkdown content={`## ${selected}\n\nThe rendered document.`} className="openspec-document openspec-document-compact" />
          </OpenSpecDocumentPreview>
        </OpenSpecDocumentFiles>
      </OpenSpecDocumentPane>
    </div>
  )
}
