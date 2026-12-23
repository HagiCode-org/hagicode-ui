import { Button } from '@hagicode/ui/button'
import { ArrowRightIcon, PlusIcon } from 'lucide-react'

export default function ButtonExample() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button>Default</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="destructive">Destructive</Button>
        <Button variant="link">Link</Button>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="xs">Extra small</Button>
        <Button size="sm">Small</Button>
        <Button size="lg">Large</Button>
        <Button size="mobile-lg">Touch</Button>
        <Button size="icon" aria-label="Add">
          <PlusIcon />
        </Button>
        <Button>
          Continue
          <ArrowRightIcon data-icon="inline-end" />
        </Button>
        <Button disabled>Disabled</Button>
      </div>
    </div>
  )
}
