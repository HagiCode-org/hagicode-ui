import { Button } from '@hagicode/ui/button'
import { Tooltip, TooltipContent, TooltipTrigger } from '@hagicode/ui/tooltip'

const SIDES = ['top', 'right', 'bottom', 'left'] as const

export default function TooltipExample() {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {SIDES.map((side) => (
        <Tooltip key={side}>
          <TooltipTrigger asChild>
            <Button variant="outline">{side}</Button>
          </TooltipTrigger>
          <TooltipContent side={side}>Tooltip on the {side}</TooltipContent>
        </Tooltip>
      ))}
    </div>
  )
}
