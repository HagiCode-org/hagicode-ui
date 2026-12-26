import { Button } from '@hagicode/ui/button'
import { resolveSideDockTab, useSideDockState } from '@hagicode/ui/use-side-dock-state'

export default function Example() {
  const dock = useSideDockState<'agents' | 'files'>('demo')
  const tab = resolveSideDockTab(dock.tab, ['agents', 'files'])

  return (
    <div className="flex items-center gap-2 text-sm">
      <Button variant="outline" size="sm" onClick={dock.toggle}>
        {dock.open ? 'Close' : 'Open'}
      </Button>
      <Button variant="ghost" size="sm" onClick={() => dock.select('files')}>
        Files
      </Button>
      <span>
        {dock.open ? 'open' : 'closed'} on {tab}
      </span>
    </div>
  )
}
