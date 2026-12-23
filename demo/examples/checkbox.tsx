import { Checkbox } from '@hagicode/ui/checkbox'
import { Label } from '@hagicode/ui/label'

export default function Example() {
  return (
    <div className="flex flex-col gap-3">
      <Label>
        <Checkbox defaultChecked /> Checked
      </Label>
      <Label>
        <Checkbox checked="indeterminate" /> Indeterminate
      </Label>
      <Label>
        <Checkbox disabled /> Disabled
      </Label>
    </div>
  )
}
