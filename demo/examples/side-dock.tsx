import { SessionSideDock } from '@hagicode/ui/side-dock'
import { useSideDockState } from '@hagicode/ui/use-side-dock-state'
import { FileDiff } from 'lucide-react'

export default function Example() {
  const dock = useSideDockState<'files' | 'notes'>('demo')

  return (
    <div className="w-full max-w-sm">
      <SessionSideDock
        variant="card"
        activeTab={dock.tab ?? 'files'}
        open={dock.open}
        onSelectTab={dock.select}
        onToggle={dock.toggle}
        tabs={[
          {
            id: 'files',
            label: 'Files',
            ariaLabel: 'Files, 3 changed',
            icon: <FileDiff className="side-dock-chip-icon" width={14} height={14} aria-hidden="true" />,
            glance: <span className="side-dock-figure">3</span>,
            renderBody: () => <p className="p-3 text-sm">src/search.ts, src/index.ts, README.md</p>,
          },
          {
            id: 'notes',
            label: 'Notes',
            ariaLabel: 'Notes, 1',
            glance: <span className="side-dock-figure">1</span>,
            summary: 'Updated just now',
            renderBody: () => <p className="p-3 text-sm">Check the flaky upload test.</p>,
          },
        ]}
      />
    </div>
  )
}
