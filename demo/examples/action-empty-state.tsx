import { Inbox } from 'lucide-react'
import { ActionEmptyState } from '@hagicode/ui/action-empty-state'

export default function Example() {
  return (
    <ActionEmptyState
      icon={<Inbox />}
      title="Nothing in this library yet"
      description="Add an item from a file or a link, and it will show up here."
      actionLabel="Add an item"
      onAction={() => {}}
      secondaryActionLabel="Learn more"
      onSecondaryAction={() => {}}
    />
  )
}
