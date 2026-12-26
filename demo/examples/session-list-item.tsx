import { Badge } from '@hagicode/ui/badge'
import { SessionListItem } from '@hagicode/ui/session-list-item'
import { StatusPill, StatusPillSpinner } from '@hagicode/ui/session-status-pill'
import { Bot, MessageCircle } from 'lucide-react'
import { useState } from 'react'

export default function Example() {
  const [selected, setSelected] = useState('a')
  const row = (id: string, title: string, running: boolean) => (
    <SessionListItem
      sessionId={id}
      ariaLabel={`Session ${title}`}
      isSelected={selected === id}
      isRunning={running}
      onClick={() => setSelected(id)}
      onContextMenu={(event) => event.preventDefault()}
      code={
        <Badge variant="outline" className="h-5 shrink-0 py-0 font-mono text-xs">
          #12
        </Badge>
      }
      marks={<MessageCircle aria-label="Chat" role="img" className="h-4 w-4 shrink-0 text-muted-foreground" />}
      projectName="orbit-notes"
      time={{ text: '5 minutes ago', title: '5 minutes ago' }}
      icon={<Bot className="size-6 shrink-0" />}
      title={title}
      status={running ? <StatusPill label="Executing" toneClass="border-primary text-primary-text" icon={<StatusPillSpinner />} /> : <StatusPill label="Completed" toneClass="border-border text-muted-foreground" />}
    />
  )

  return (
    <div role="list" className="w-full max-w-xs">
      {row('a', 'Add offline search to the notes list', true)}
      {row('b', 'Fix the flaky upload test', false)}
    </div>
  )
}
