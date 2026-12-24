import { Button } from '@hagicode/ui/button'
import { ButtonGroup, ButtonGroupSeparator } from '@hagicode/ui/button-group'

export default function Example() {
  return (
    <ButtonGroup>
      <Button variant="secondary">Commit</Button>
      <ButtonGroupSeparator />
      <Button variant="secondary">Push</Button>
    </ButtonGroup>
  )
}
