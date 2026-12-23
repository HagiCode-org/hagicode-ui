import { StandardActionButton } from '@hagicode/ui/standard-action-button'
import { PlayIcon } from 'lucide-react'

export default function Example() {
  return (
    <div className="flex flex-wrap gap-2">
      {(['neutral', 'success', 'info', 'warning', 'ai', 'destructive'] as const).map((tone) => (
        <StandardActionButton key={tone} tone={tone} icon={<PlayIcon />}>
          {tone}
        </StandardActionButton>
      ))}
      <StandardActionButton loading>loading</StandardActionButton>
    </div>
  )
}
