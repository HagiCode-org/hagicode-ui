import { LetterAvatar } from '@hagicode/ui/letter-avatar'

export default function Example() {
  return (
    <div className="flex items-center gap-2">
      <LetterAvatar label="Hagi Code" size="sm" />
      <LetterAvatar label="Claude" />
      <LetterAvatar label="Open Spec" size="lg" />
    </div>
  )
}
