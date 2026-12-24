import { TextSwitch } from '@hagicode/ui/text-switch'

export default function Example() {
  return (
    <div className="flex items-center gap-4">
      <TextSwitch checkedLabel="Edit" uncheckedLabel="Read" defaultChecked aria-label="Mode" />
      <TextSwitch size="sm" checkedLabel="On" uncheckedLabel="Off" aria-label="Notifications" />
    </div>
  )
}
