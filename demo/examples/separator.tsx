import { Separator } from '@hagicode/ui/separator'

export default function Example() {
  return (
    <div className="flex flex-col gap-3 text-sm">
      <span>Above</span>
      <Separator />
      <div className="flex h-5 gap-3">
        <span>Left</span>
        <Separator orientation="vertical" />
        <span>Right</span>
      </div>
    </div>
  )
}
