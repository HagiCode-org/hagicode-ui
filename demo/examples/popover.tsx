import { Button } from '@hagicode/ui/button'
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from '@hagicode/ui/popover'

export default function Example() {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" className="self-start">Open popover</Button>
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Workspace</PopoverTitle>
          <PopoverDescription>Settings apply to this workspace only.</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  )
}
