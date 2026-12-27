import { useState } from 'react'
import { Columns3, KanbanSquare, MonitorPlay } from 'lucide-react'
import { LAYOUT_STORYBOARD, type LayoutPreviewVariant } from '@hagicode/ui/layout-preview'
import { LayoutSwitcher, type LayoutSwitcherOption } from '@hagicode/ui/layout-switcher'

const views: Array<[LayoutPreviewVariant, string, typeof Columns3, string]> = [
  ['classic', 'Classic', Columns3, 'var(--muted-foreground)'],
  ['kanban-full', 'Execution Flow Kanban', KanbanSquare, 'var(--status-info)'],
  ['kanban-command', 'Command View', MonitorPlay, 'var(--signal-gold)'],
]

export default function Example() {
  const [view, setView] = useState<LayoutPreviewVariant>('kanban-full')
  const options: LayoutSwitcherOption<LayoutPreviewVariant>[] = views.map(([value, label, icon, accent]) => ({
    value,
    preview: value,
    label,
    icon,
    accent,
    badge: 'View',
    description: `The ${label} screen.`,
    bestFor: 'Trying the switcher.',
    tradeoff: 'This one only changes the demo.',
    active: view === value,
    steps: LAYOUT_STORYBOARD[value],
  }))
  return (
    <div className="flex items-center gap-3 text-sm">
      <LayoutSwitcher groups={[{ id: 'views', label: 'Session views', options }]} onSelect={setView} />
      <span className="text-muted-foreground">Current view: {view}</span>
    </div>
  )
}
