import { Button } from '@hagicode/ui/button'
import { SaveFavoritePrompt } from '@hagicode/ui/save-favorite-prompt'
import { useState } from 'react'

export default function Example() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Save this setup
      </Button>
      <SaveFavoritePrompt
        open={open}
        title="Save as favorite"
        description="Name this setup."
        cancelLabel="Cancel"
        confirmLabel="Save"
        nameInvalidError="A name cannot contain “..”."
        isValidName={(name) => name.length > 0 && !name.includes('..')}
        onOpenChange={setOpen}
        onConfirm={() => setOpen(false)}
      />
    </>
  )
}
