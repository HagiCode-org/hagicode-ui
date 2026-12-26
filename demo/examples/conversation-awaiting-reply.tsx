import { ConversationAwaitingReply } from '@hagicode/ui/conversation/conversation-awaiting-reply'
import { useState } from 'react'

export default function Example() {
  const [startedAt] = useState(() => new Date(Date.now() - 42_000).toISOString())

  return <ConversationAwaitingReply startedAt={startedAt} animate />
}
