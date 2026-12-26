import { QueuePopover } from '@hagicode/ui/conversation/queue-popover'
import { buildQueueRowKeys } from '@hagicode/ui/conversation/queue-row-motion'
import { QueueTrigger } from '@hagicode/ui/conversation/queue-trigger'
import { useMemo, useState } from 'react'

const QUEUED_AT = new Date(Date.now() - 5 * 60_000).toISOString()
const DUE_AT = new Date(Date.now() + 3_600_000).toISOString()

export default function Example() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState(['Run the tests again', 'Then update the changelog', 'Open a pull request'])
  const pending = useMemo(() => buildQueueRowKeys(messages, (message) => ({ id: message, fallback: message })), [messages])

  return (
    <div className="flex">
      <QueuePopover
        open={open}
        onOpenChange={setOpen}
        count={messages.length}
        pending={pending}
        steerAvailable
        describePending={(message) => ({
          content: message,
          editing: message.startsWith('Run'),
          queuedAt: QUEUED_AT,
          onCancel: () => setMessages((current) => current.filter((entry) => entry !== message)),
          onSteer: () => setMessages((current) => current.filter((entry) => entry !== message)),
          steerDisabled: message.startsWith('Open'),
          steerIneligible: message.startsWith('Open'),
        })}
        scheduled={[{ id: 'nightly', content: 'Nightly review', editing: false, dueAtUtc: DUE_AT, onCancel: () => undefined }]}
      >
        <QueueTrigger count={messages.length} label={`Queued ${messages.length}`} />
      </QueuePopover>
    </div>
  )
}
