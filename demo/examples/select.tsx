import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@hagicode/ui/select'

export default function Example() {
  return (
    <Select defaultValue="system">
      <SelectTrigger className="w-48" aria-label="Theme">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="light">Light</SelectItem>
        <SelectItem value="dark">Dark</SelectItem>
        <SelectItem value="system">System</SelectItem>
      </SelectContent>
    </Select>
  )
}
