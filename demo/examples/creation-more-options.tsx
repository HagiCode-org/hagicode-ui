import { CreationMoreOptions } from '@hagicode/ui/creation-more-options'
import { useState } from 'react'

export default function Example() {
  const [open, setOpen] = useState(false)

  return (
    <CreationMoreOptions open={open} onOpenChange={setOpen} className="w-full max-w-xs">
      <p className="text-sm">The branch name and the model live here.</p>
    </CreationMoreOptions>
  )
}
