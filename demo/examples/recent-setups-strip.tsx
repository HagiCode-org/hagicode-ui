import { RecentSetupsStrip, type RecentSetupChip } from '@hagicode/ui/recent-setups-strip'
import { useState } from 'react'

const setups: RecentSetupChip[] = [
  { id: 'a', label: 'web · core', hiddenNameCount: 1, projectName: 'orbit-notes', description: 'web (edit)\ncore (reference)', writeCount: 1, readCount: 2, referenceCount: 0, shortcut: [{ kind: 'modifier', name: 'ctrl' }, { kind: 'key', value: '1' }] },
  { id: 'b', label: 'docs', hiddenNameCount: 0, projectName: 'orbit-notes', description: 'docs (edit)', writeCount: 1, readCount: 0, referenceCount: 1 },
]

export default function Example() {
  const [active, setActive] = useState<string | null>('a')

  return (
    <div className="w-full max-w-sm">
      <RecentSetupsStrip setups={setups} activeSetupId={active} showProjectName={false} onApply={setActive} />
    </div>
  )
}
