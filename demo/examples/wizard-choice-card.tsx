import { WizardChoiceCard } from '@hagicode/ui/wizard-choice-card'
import { Bot, SquareTerminal } from 'lucide-react'
import { useState } from 'react'

const choices = [
  { id: 'claude', label: 'Claude Code', description: 'Found on this computer', Icon: Bot },
  { id: 'codex', label: 'Codex', description: 'Found on this computer', Icon: SquareTerminal },
]

export default function Example() {
  const [picked, setPicked] = useState('claude')

  return (
    <div role="radiogroup" aria-label="CLI" className="flex w-full max-w-md flex-col gap-2">
      {choices.map(({ id, label, description, Icon }) => (
        <WizardChoiceCard key={id} label={label} description={description} icon={<Icon size={20} />} selected={picked === id} onSelect={() => setPicked(id)} />
      ))}
    </div>
  )
}
