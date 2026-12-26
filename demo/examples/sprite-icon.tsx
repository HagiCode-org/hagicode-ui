import { SpriteIcon, type SpriteSheet } from '@hagicode/ui/sprite-icon'

// Eight 64px cells in two rows with 2px gutters, drawn here so the example needs no image files.
const faces = Array.from({ length: 8 }, (_, index) => `<g transform="translate(${(index % 4) * 66} ${Math.floor(index / 4) * 66})"><path d="M8 6l16 14h16L56 6v32c0 30-48 30-48 0z" fill="hsl(${index * 45} 55% 62%)"/><circle cx="23" cy="36" r="4" fill="#1b1b1b"/><circle cx="41" cy="36" r="4" fill="#1b1b1b"/></g>`)
const url = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="262" height="130">${faces.join('')}</svg>`)}`
const sheet: SpriteSheet = { url, cellSize: 64, gutter: 2, columns: 4, sheetWidth: 262, sheetHeight: 130 }

export default function Example() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <SpriteIcon sheet={sheet} index={0} size={24} label="Red face" />
      <SpriteIcon sheet={sheet} index={2} size={36} />
      <SpriteIcon sheet={sheet} index={5} size={48} />
      {/* Without `size`, the box comes from the classes. */}
      <SpriteIcon sheet={sheet} index={7} className="size-16 rounded-full border" />
    </div>
  )
}
