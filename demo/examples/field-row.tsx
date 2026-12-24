import { FieldRow } from '@hagicode/ui/field-row'
import { Input } from '@hagicode/ui/input'

export default function Example() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <FieldRow id="demo-field-row-hint" label="Workspace" hint="The folder the run starts in.">
        <Input id="demo-field-row-hint" defaultValue="~/projects/app" />
      </FieldRow>
      <FieldRow id="demo-field-row-error" label="Port" error="Enter a number from 1 to 65535.">
        <Input id="demo-field-row-error" defaultValue="70000" aria-invalid aria-describedby="demo-field-row-error-error" />
      </FieldRow>
    </div>
  )
}
