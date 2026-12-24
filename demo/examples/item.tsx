import { Button } from '@hagicode/ui/button'
import { Item, ItemActions, ItemContent, ItemDescription, ItemTitle } from '@hagicode/ui/item'

export default function Example() {
  return (
    <Item variant="outline">
      <ItemContent>
        <ItemTitle>hagicode-core</ItemTitle>
        <ItemDescription>Two commits ahead of the remote.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button variant="outline" size="sm">
          Push
        </Button>
      </ItemActions>
    </Item>
  )
}
