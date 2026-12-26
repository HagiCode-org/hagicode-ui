import { Button } from '@hagicode/ui/button'
import { TypeToConfirmDialog } from '@hagicode/ui/type-to-confirm-dialog'
import { useState } from 'react'

export default function Example() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="destructive" onClick={() => setOpen(true)}>
        Delete project
      </Button>
      <TypeToConfirmDialog
        open={open}
        confirmValue="orbit-notes"
        onClose={() => setOpen(false)}
        onConfirm={() => setOpen(false)}
        title="Delete this project?"
        description="orbit-notes and its history are removed for good."
        consequencesTitle="This removes:"
        consequences={['Every session', 'Every message']}
      />
    </>
  )
}
