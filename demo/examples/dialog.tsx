import { Button } from '@hagicode/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@hagicode/ui/dialog'
import { Input } from '@hagicode/ui/input'

export default function DialogExample() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="self-start">
          Rename project
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename project</DialogTitle>
          <DialogDescription>The new name is visible to everyone in the workspace.</DialogDescription>
        </DialogHeader>
        <Input defaultValue="my-project" aria-label="Project name" />
        <DialogFooter showCloseButton closeLabel="Cancel">
          <Button>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
