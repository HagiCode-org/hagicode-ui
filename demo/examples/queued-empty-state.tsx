import { ConversationQueuedEmptyState } from '@hagicode/ui/conversation/queued-empty-state'

export default function Example() {
  return (
    <div className="w-full max-w-md">
      <ConversationQueuedEmptyState queueCount={2} />
    </div>
  )
}
