import { Button } from '@hagicode/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from '@hagicode/ui/empty'

export default function Example() {
  return (
    <Empty variant="panel">
      <EmptyHeader>
        <EmptyTitle>No sessions yet</EmptyTitle>
        <EmptyDescription>Start one to see it here.</EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button size="sm">New session</Button>
      </EmptyContent>
    </Empty>
  )
}
