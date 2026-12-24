import { Button } from '@hagicode/ui/button'
import { HagiPanel, HagiPanelActions, HagiPanelContent, HagiPanelDescription, HagiPanelHeader, HagiPanelTitle } from '@hagicode/ui/hagi-panel'

export default function Example() {
  return (
    <HagiPanel>
      <HagiPanelHeader>
        <HagiPanelTitle>Repositories</HagiPanelTitle>
        <HagiPanelDescription>Everything this project manages.</HagiPanelDescription>
        <HagiPanelActions>
          <Button size="sm">Add</Button>
        </HagiPanelActions>
      </HagiPanelHeader>
      <HagiPanelContent>No repositories yet.</HagiPanelContent>
    </HagiPanel>
  )
}
