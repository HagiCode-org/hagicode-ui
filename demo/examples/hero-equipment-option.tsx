import { Badge } from '@hagicode/ui/badge'
import { HeroEquipmentOption } from '@hagicode/ui/hero-equipment-option'
import { Bot, SquareTerminal } from 'lucide-react'
import { useState } from 'react'

const items = [
  { id: 'claude', name: 'Claude Code', detail: 'claude', Icon: Bot },
  { id: 'codex', name: 'Codex', detail: 'codex', Icon: SquareTerminal, beta: true },
]

export default function Example() {
  const [picked, setPicked] = useState('claude')

  return (
    <div className="grid w-full max-w-lg grid-cols-2 gap-2">
      {items.map(({ id, name, detail, Icon, beta }) => (
        <HeroEquipmentOption
          key={id}
          name={name}
          detail={detail}
          selected={picked === id}
          onPick={() => setPicked(id)}
          icon={<Icon size={24} />}
          badge={beta ? <Badge variant="info">Beta</Badge> : null}
        />
      ))}
    </div>
  )
}
