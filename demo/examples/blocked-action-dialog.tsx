import { BlockedActionDialog } from '@hagicode/ui/blocked-action-dialog'
import { Button } from '@hagicode/ui/button'
import { useState } from 'react'

export default function Example() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Delete project
      </Button>
      <BlockedActionDialog
        open={open}
        onClose={() => setOpen(false)}
        title="The project cannot be deleted yet"
        description="Archive these sessions first."
        listTitle="Sessions still open"
        items={[{ id: 'a', title: 'Fix the flaky upload test', reference: '#8f31c2aa', date: 'Dec 24, 2026', status: 'executing' }]}
      />
    </>
  )
}
