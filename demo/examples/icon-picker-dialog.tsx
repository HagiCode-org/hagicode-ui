import { Button } from '@hagicode/ui/button'
import { IconGroupBrowser } from '@hagicode/ui/icon-group-browser'
import { IconPickerDialog } from '@hagicode/ui/icon-picker-dialog'
import { SpriteIcon, type SpriteSheet } from '@hagicode/ui/sprite-icon'
import { useState } from 'react'

const faces = Array.from({ length: 20 }, (_, index) => `<g transform="translate(${(index % 5) * 66} ${Math.floor(index / 5) * 66})"><path d="M8 6l16 14h16L56 6v32c0 30-48 30-48 0z" fill="hsl(${index * 18} 55% 62%)"/><circle cx="23" cy="36" r="4" fill="#1b1b1b"/><circle cx="41" cy="36" r="4" fill="#1b1b1b"/></g>`)
const url = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="328" height="262">${faces.join('')}</svg>`)}`
const sheet: SpriteSheet = { url, cellSize: 64, gutter: 2, columns: 5, sheetWidth: 328, sheetHeight: 262 }

export default function Example() {
  const [open, setOpen] = useState(false)
  const [icon, setIcon] = useState(2)

  return (
    <div className="flex items-center gap-3">
      <SpriteIcon sheet={sheet} index={icon} size={36} label={`Face ${icon + 1}`} />
      <Button variant="outline" onClick={() => setOpen(true)}>
        Change icon
      </Button>
      <IconPickerDialog
        open={open}
        onOpenChange={setOpen}
        initialGroup={Math.floor(icon / 5)}
        initialSelected={String(icon)}
        onConfirm={(key) => setIcon(Number(key))}
        onRandom={() => {
          const index = Math.floor(Math.random() * 20)
          return { key: String(index), group: Math.floor(index / 5) }
        }}
      >
        {(picker) => (
          <IconGroupBrowser
            {...picker}
            groupCount={4}
            items={Array.from({ length: 5 }, (_, position) => ({ key: String(picker.group * 5 + position), label: `Face ${picker.group * 5 + position + 1}` }))}
            renderIcon={(key) => <SpriteIcon sheet={sheet} index={Number(key)} size={36} />}
            gridClassName="grid-cols-5"
          />
        )}
      </IconPickerDialog>
    </div>
  )
}
