import { Button } from '@hagicode/ui/button'
import { ConfirmDialog } from '@hagicode/ui/confirm-dialog'
import { useState } from 'react'

export default function Example() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="destructive" className="self-start" onClick={() => setOpen(true)}>
        Delete session
      </Button>
      <ConfirmDialog isOpen={open} title="Delete session?" message="Its messages cannot be restored." manageFocus onSkip={() => setOpen(false)} onConfirm={() => setOpen(false)} onCancel={() => setOpen(false)} />
    </>
  )
}
