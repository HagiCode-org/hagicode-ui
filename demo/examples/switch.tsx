import { Label } from '@hagicode/ui/label'
import { Switch } from '@hagicode/ui/switch'

export default function Example() {
  return (
    <div className="flex flex-col gap-3">
      <Label>
        <Switch defaultChecked /> Default
      </Label>
      <Label>
        <Switch size="sm" /> Small
      </Label>
    </div>
  )
}
