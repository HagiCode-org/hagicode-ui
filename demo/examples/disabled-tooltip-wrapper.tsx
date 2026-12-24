import { Button } from '@hagicode/ui/button'
import { DisabledTooltipWrapper } from '@hagicode/ui/disabled-tooltip-wrapper'

export default function Example() {
  return (
    <DisabledTooltipWrapper disabled content="Pick a repository first.">
      <Button disabled>Start run</Button>
    </DisabledTooltipWrapper>
  )
}
