import { AgentCliFeatureIndicators } from '@hagicode/ui/agent-cli-feature-indicators'
import { Image, MessageSquare, Puzzle } from 'lucide-react'

export default function Example() {
  return (
    <AgentCliFeatureIndicators
      slots={[
        { id: 'chat', icon: MessageSquare, supported: true, label: 'Chat: supported' },
        { id: 'image', icon: Image, supported: false, label: 'Image input: not supported', reason: 'The model cannot read images.' },
        { id: 'skills', icon: Puzzle, supported: true, label: 'Built-in skills: supported' },
      ]}
    />
  )
}
