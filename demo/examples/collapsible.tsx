import { Button } from '@hagicode/ui/button'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@hagicode/ui/collapsible'

export default function Example() {
  return (
    <Collapsible className="flex flex-col items-start gap-2">
      <CollapsibleTrigger asChild>
        <Button variant="outline">Toggle details</Button>
      </CollapsibleTrigger>
      <CollapsibleContent className="text-sm text-muted-foreground">Three files changed in the last run.</CollapsibleContent>
    </Collapsible>
  )
}
