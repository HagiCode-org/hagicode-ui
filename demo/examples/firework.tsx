import { Firework } from '@hagicode/ui/firework'

export default function Example() {
  return (
    <div className="relative w-fit rounded-lg border border-border px-4 py-2 text-sm">
      Happy New Year
      <Firework className="absolute -top-1 -right-1" />
    </div>
  )
}
