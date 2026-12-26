import { useState } from 'react'
import { Button } from '@hagicode/ui/button'
import { CommandPalette } from '@hagicode/ui/command-palette'
import { filterPaletteEntries, type PaletteGroup, type PaletteListEntry } from '@hagicode/ui/palette/filter'
import { ShortcutKeys } from '@hagicode/ui/shortcut-keys'

const GROUPS: PaletteGroup[] = [
  { id: 'commands', scope: 'commands' },
  { id: 'settings', scope: 'settings' },
]
const TITLES: Record<string, string> = { commands: 'Commands', settings: 'Settings' }
const ENTRIES: (PaletteListEntry & { key?: string })[] = [
  { id: 'new', group: 'commands', label: 'New session', search: 'create chat', key: 'N' },
  { id: 'review', group: 'commands', label: 'Review changes', search: 'diff git', key: 'R' },
  { id: 'theme', group: 'settings', label: 'Theme', detail: 'Appearance', search: 'dark light' },
  { id: 'language', group: 'settings', label: 'Language', detail: 'General', search: 'locale' },
]

export default function Example() {
  const [open, setOpen] = useState(false)
  const [chosen, setChosen] = useState('')
  return (
    <div className="flex items-center gap-3">
      <Button onClick={() => setOpen(true)}>Open palette</Button>
      <span className="text-sm text-muted-foreground">{chosen}</span>
      <CommandPalette
        open={open}
        onOpenChange={setOpen}
        getEntries={(query) => filterPaletteEntries(ENTRIES, query, GROUPS)}
        onChoose={(entry) => setChosen(entry.label)}
        groupLabel={(group) => TITLES[group] ?? group}
        renderHint={(entry) => (entry.key ? <ShortcutKeys tokens={[{ kind: 'key', value: entry.key }]} /> : null)}
        footer={
          <>
            <span>↑↓ move</span>
            <span>Enter open</span>
            <span>{'> commands · # settings'}</span>
          </>
        }
      />
    </div>
  )
}
