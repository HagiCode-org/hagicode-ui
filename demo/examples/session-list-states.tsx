import { SessionListEmptyState, SessionListErrorState } from '@hagicode/ui/session-list-states'
import { MessageSquarePlus } from 'lucide-react'

export default function Example() {
  return (
    <div className="flex w-full max-w-xs flex-col gap-3">
      <SessionListEmptyState actionIcon={<MessageSquarePlus className="h-4 w-4" aria-hidden="true" />} onAction={() => {}} />
      <SessionListErrorState error="Failed to fetch" onRetry={() => {}} />
    </div>
  )
}
