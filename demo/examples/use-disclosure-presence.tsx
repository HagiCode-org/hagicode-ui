import { Button } from '@hagicode/ui/button'
import { useDisclosurePresence } from '@hagicode/ui/use-disclosure-presence'
import { useState } from 'react'

export default function Example() {
  const [open, setOpen] = useState(false)
  const presence = useDisclosurePresence(open, 400)

  return (
    <div className="flex flex-col items-center gap-2 text-sm">
      <Button variant="outline" size="sm" onClick={() => setOpen((value) => !value)}>
        Toggle
      </Button>
      {presence.mounted ? (
        <p className="transition-opacity duration-300 data-[state=closed]:opacity-0" data-state={presence.state}>
          Stays mounted while it fades out.
        </p>
      ) : null}
    </div>
  )
}
