import { Toggle } from '@hagicode/ui/toggle'
import { ToggleGroup, ToggleGroupItem } from '@hagicode/ui/toggle-group'

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Toggle variant="outline">Wrap lines</Toggle>
      <ToggleGroup type="single" defaultValue="list" variant="outline" spacing={0}>
        <ToggleGroupItem value="list">List</ToggleGroupItem>
        <ToggleGroupItem value="board">Board</ToggleGroupItem>
      </ToggleGroup>
    </div>
  )
}
