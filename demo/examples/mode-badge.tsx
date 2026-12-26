import { ModeBadge } from '@hagicode/ui/conversation/mode-badge'

export default function Example() {
  return (
    <div className="flex gap-2">
      <ModeBadge mode="Readonly" />
      <ModeBadge mode="Edit" />
    </div>
  )
}
