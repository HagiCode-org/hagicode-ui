import { IconGroupBrowser } from '@hagicode/ui/icon-group-browser'
import { SpriteIcon, type SpriteSheet } from '@hagicode/ui/sprite-icon'
import { useState } from 'react'

const faces = Array.from({ length: 20 }, (_, index) => `<g transform="translate(${(index % 5) * 66} ${Math.floor(index / 5) * 66})"><path d="M8 6l16 14h16L56 6v32c0 30-48 30-48 0z" fill="hsl(${index * 18} 55% 62%)"/><circle cx="23" cy="36" r="4" fill="#1b1b1b"/><circle cx="41" cy="36" r="4" fill="#1b1b1b"/></g>`)
const url = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="328" height="262">${faces.join('')}</svg>`)}`
const sheet: SpriteSheet = { url, cellSize: 64, gutter: 2, columns: 5, sheetWidth: 328, sheetHeight: 262 }

export default function Example() {
  const [group, setGroup] = useState(0)
  const [selected, setSelected] = useState<string | null>('1')

  return (
    <div className="flex w-full max-w-sm flex-col gap-3">
      <IconGroupBrowser
        group={group}
        groupCount={4}
        onGroupChange={setGroup}
        items={Array.from({ length: 5 }, (_, position) => ({ key: String(group * 5 + position), label: `Face ${group * 5 + position + 1}` }))}
        renderIcon={(key) => <SpriteIcon sheet={sheet} index={Number(key)} size={36} />}
        selected={selected}
        onSelect={setSelected}
        gridClassName="grid-cols-5"
        summary={selected ? `Face ${Number(selected) + 1} selected` : 'Pick one'}
      />
    </div>
  )
}
