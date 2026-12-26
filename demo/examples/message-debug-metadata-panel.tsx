import { MessageDebugMetadataPanel } from '@hagicode/ui/conversation/message-debug-metadata-panel'

const METADATA = { sessionId: 'ses_01hz', resumeMode: 'continue', eventTimestamp: '2026-12-01T10:00:00Z' }

export default function Example() {
  return (
    <div className="flex w-full max-w-md flex-col items-start gap-3">
      <MessageDebugMetadataPanel metadata={METADATA} compact />
      <MessageDebugMetadataPanel metadata={METADATA} className="w-full" />
    </div>
  )
}
