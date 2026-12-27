import { useState } from 'react'
import { Button } from '@hagicode/ui/button'
import { ShortcutHelpDialog } from '@hagicode/ui/shortcut-help-dialog'

export default function Example() {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Keyboard shortcuts
      </Button>
      <ShortcutHelpDialog
        open={open}
        onOpenChange={setOpen}
        groups={[
          { id: 'general', title: 'General', items: [{ id: 'palette', label: 'Open the command palette', bindings: [[{ kind: 'modifier', name: 'ctrl' }, { kind: 'key', value: 'K' }]] }] },
          { id: 'layouts', title: 'Layouts', items: [{ id: 'classic', label: 'Classic layout', bindings: [[{ kind: 'key', value: 'G' }, { kind: 'key', value: 'C' }]] }] },
        ]}
      />
    </>
  )
}
