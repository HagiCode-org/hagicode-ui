import { Button } from '@hagicode/ui/button'
import { DiscardChangesDialog } from '@hagicode/ui/discard-changes-dialog'
import { useState } from 'react'

export default function Example() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Close the editor
      </Button>
      <DiscardChangesDialog open={open} onOpenChange={setOpen} onConfirm={() => {}} />
    </>
  )
}
