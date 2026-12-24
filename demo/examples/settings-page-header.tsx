import { Button } from '@hagicode/ui/button'
import { SettingsPageHeader } from '@hagicode/ui/settings-page-header'

export default function Example() {
  return (
    <SettingsPageHeader
      description="Changes apply to every workspace on this device. Save to keep them, or cancel to go back to the saved values."
      actions={
        <>
          <Button variant="outline" size="sm">
            Cancel
          </Button>
          <Button size="sm">Save</Button>
        </>
      }
    />
  )
}
