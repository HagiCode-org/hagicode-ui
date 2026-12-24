import { Field, FieldDescription, FieldGroup, FieldLabel } from '@hagicode/ui/field'
import { Input } from '@hagicode/ui/input'

export default function Example() {
  return (
    <FieldGroup className="max-w-sm">
      <Field>
        <FieldLabel htmlFor="demo-field-name">Project name</FieldLabel>
        <Input id="demo-field-name" placeholder="hagicode" />
        <FieldDescription>Shown in the project list.</FieldDescription>
      </Field>
    </FieldGroup>
  )
}
