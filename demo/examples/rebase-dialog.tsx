import { Button } from '@hagicode/ui/button'
import { RebaseDialog } from '@hagicode/ui/rebase-dialog'
import { useState } from 'react'

export default function Example() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Rebase
      </Button>
      <RebaseDialog open={open} onOpenChange={setOpen} onConfirm={() => setOpen(false)} currentBranch="feature/search" targetBranch="origin/main" isDirty={false} isSubmitting={false} />
    </>
  )
}
