import { Button } from '@hagicode/ui/button'
import { HoverCard, HoverCardContent, HoverCardTrigger } from '@hagicode/ui/hover-card'

export default function Example() {
  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <Button variant="link">hagicode-core</Button>
      </HoverCardTrigger>
      <HoverCardContent>The backend: ASP.NET Core API and Orleans workflows.</HoverCardContent>
    </HoverCard>
  )
}
