import { DocumentBlockRenderer } from '@hagicode/ui/conversation/document-block-renderer'

export default function Example() {
  return (
    <div className="w-full max-w-md">
      <DocumentBlockRenderer
        content={{
          title: 'release-notes.md',
          mediaType: 'text/markdown',
          size: 2048,
          extractedText: 'Version 0.26.0\nQueue views\nTranscript blocks\nTool views\nOpenSpec viewer',
          citations: [{}, {}],
        }}
      />
    </div>
  )
}
