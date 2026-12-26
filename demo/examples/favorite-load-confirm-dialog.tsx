import { Button } from '@hagicode/ui/button'
import { FavoriteLoadConfirmDialog } from '@hagicode/ui/favorite-load-confirm-dialog'
import { useState } from 'react'

export default function Example() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Load a setup
      </Button>
      <FavoriteLoadConfirmDialog
        open={open}
        title="Replace the form?"
        description="Loading “Weekly review” overwrites what you have typed."
        cancelLabel="Keep"
        confirmLabel="Replace"
        onConfirm={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      />
    </>
  )
}
