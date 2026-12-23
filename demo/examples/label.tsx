import { Input } from '@hagicode/ui/input'
import { Label } from '@hagicode/ui/label'

export default function Example() {
  return (
    <div className="flex max-w-sm flex-col gap-2">
      <Label htmlFor="project-name">Project name</Label>
      <Input id="project-name" placeholder="my-project" />
    </div>
  )
}
