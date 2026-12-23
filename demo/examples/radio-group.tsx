import { Label } from '@hagicode/ui/label'
import { RadioGroup, RadioGroupItem } from '@hagicode/ui/radio-group'

export default function Example() {
  return (
    <RadioGroup defaultValue="local" aria-label="Deployment">
      <Label>
        <RadioGroupItem value="local" /> Local
      </Label>
      <Label>
        <RadioGroupItem value="server" /> Server
      </Label>
    </RadioGroup>
  )
}
