import { TabPanelFixed } from '@hagicode/ui/tab-panel-fixed'

const tabs = [
  { value: 'plan', label: 'Plan', content: <p className="p-4 text-sm">The plan of this run.</p> },
  { value: 'files', label: 'Files', badge: 3, content: <p className="p-4 text-sm">Three files changed.</p> },
]

export default function Example() {
  return (
    <div className="h-48 w-full overflow-hidden rounded-lg border">
      <TabPanelFixed tabs={tabs} overflowTabs={[{ value: 'log', label: 'Log', content: <p className="p-4 text-sm">Nothing logged yet.</p> }]} density="compact" />
    </div>
  )
}
