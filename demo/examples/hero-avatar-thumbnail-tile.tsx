import { HeroAvatar, type HeroAvatarArt } from '@hagicode/ui/hero-avatar'
import { HeroAvatarThumbnailTile } from '@hagicode/ui/hero-avatar-thumbnail-tile'
import { ViewportLazyHeroAvatar } from '@hagicode/ui/viewport-lazy-hero-avatar'
import { useState } from 'react'

const cells = [200, 280, 30, 140].map((hue, column) => `<g transform="translate(${column * 66})"><rect width="64" height="64" fill="hsl(${hue} 60% 80%)"/><circle cx="32" cy="26" r="13" fill="hsl(${hue} 55% 38%)"/><path d="M8 64c2-28 46-28 48 0z" fill="hsl(${hue} 55% 30%)"/></g>`)
const sheetPath = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="262" height="64">${cells.join('')}</svg>`)}`
const names = ['Harbor', 'Violet', 'Ember', 'Moss']

const art = (column: number): HeroAvatarArt => ({
  alt: names[column],
  seriesName: 'Demo',
  sprite: { sheetPath, cell: { column, row: 0 }, geometry: { cellSize: 64, stride: 66, sheetWidth: 262, sheetHeight: 64 } },
})

export default function Example() {
  const [selected, setSelected] = useState(0)

  return (
    <div className="grid w-full max-w-sm grid-cols-4 gap-2.5">
      {names.map((name, column) => (
        <HeroAvatarThumbnailTile
          key={name}
          title={name}
          selected={selected === column}
          disabled={column === 3}
          onClick={() => setSelected(column)}
          preview={{ subtitle: 'Demo series', summary: 'Rest the pointer on a tile to see it larger.', stableId: `demo/${name.toLowerCase()}` }}
          renderAvatar={({ slot, ...frame }) =>
            slot === 'resting' ? (
              // Mounts the avatar only once the tile scrolls into view.
              <ViewportLazyHeroAvatar {...frame} activationSessionKey="demo" activationCacheKey={name}>
                {(lazyFrame) => <HeroAvatar {...lazyFrame} art={art(column)} />}
              </ViewportLazyHeroAvatar>
            ) : (
              <HeroAvatar {...frame} art={art(column)} />
            )
          }
        />
      ))}
    </div>
  )
}
