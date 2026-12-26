import { OpenSpecFileViewer } from '@hagicode/ui/openspec/openspec-file-viewer'
import { DocumentMarkdown } from '@hagicode/ui/markdown/document-markdown'

const PROPOSAL = '# Queue views\n\n## Why\n\nOne grammar for everything that waits to be sent.\n\n## What Changes\n\n- A trigger\n- A popover'

export default function Example() {
  return (
    <div className="h-96 w-full overflow-hidden rounded-lg border border-border">
      <OpenSpecFileViewer
        fileKey="proposal"
        label="proposal.md"
        filePath="changes/queue-views/proposal.md"
        isMarkdown
        documentKind="proposal"
        status="ready"
        content={PROPOSAL}
        isReadOnly
        onRetry={() => undefined}
        renderMarkdown={(content) => <DocumentMarkdown content={content} documentKind="proposal" className="openspec-document openspec-document-compact" />}
      />
    </div>
  )
}
