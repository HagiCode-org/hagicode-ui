import { AvatarSeriesCard } from '@hagicode/ui/avatar-series-card'
import { HeroAvatar } from '@hagicode/ui/hero-avatar'
import { useState } from 'react'

const cells = [200, 280, 30, 140].map((hue, column) => `<g transform="translate(${column * 66})"><rect width="64" height="64" fill="hsl(${hue} 60% 80%)"/><circle cx="32" cy="26" r="13" fill="hsl(${hue} 55% 38%)"/><path d="M8 64c2-28 46-28 48 0z" fill="hsl(${hue} 55% 30%)"/></g>`)
const sheetPath = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="262" height="64">${cells.join('')}</svg>`)}`

const items = ['Harbor', 'Violet', 'Ember', 'Moss'].map((title, column) => ({ id: title, title, column, preview: { subtitle: 'Demo series' } }))
const geometry = { cellSize: 64, stride: 66, sheetWidth: 262, sheetHeight: 64 }

export default function Example() {
  const [selected, setSelected] = useState('Seasons')

  return (
    <div className="grid w-full max-w-md grid-cols-2 gap-3">
      {['Seasons', 'Locked'].map((series) => (
        <AvatarSeriesCard
          key={series}
          label={series}
          items={items}
          selected={selected === series}
          unavailableReason={series === 'Locked' ? 'Not unlocked yet' : null}
          footer={<span className="text-xs font-medium">{series}</span>}
          onSelect={() => setSelected(series)}
          renderAvatar={(item, { slot: _slot, ...frame }) => <HeroAvatar {...frame} art={{ alt: item.title, seriesName: series, sprite: { sheetPath, cell: { column: item.column, row: 0 }, geometry } }} />}
        />
      ))}
    </div>
  )
}
