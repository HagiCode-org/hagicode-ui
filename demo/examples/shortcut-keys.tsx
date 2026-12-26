import { ShortcutKeys } from '@hagicode/ui/shortcut-keys'

export default function Example() {
  return (
    <div className="flex items-center gap-6">
      <ShortcutKeys tokens={[{ kind: 'mac', symbol: '⌘' }, { kind: 'key', value: 'K' }]} />
      <ShortcutKeys tokens={[{ kind: 'modifier', name: 'ctrl' }, { kind: 'modifier', name: 'shift' }, { kind: 'key', value: '1' }]} />
    </div>
  )
}
