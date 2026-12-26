import { HERO_AVATAR_LEGACY_ICONS, HeroAvatar, type HeroAvatarArt } from '@hagicode/ui/hero-avatar'
import { LetterAvatar } from '@hagicode/ui/letter-avatar'

// A sprite sheet of four 64px cells with 2px gutters, drawn here so the example needs no image files.
const cells = [200, 280, 30, 140].map((hue, column) => `<g transform="translate(${column * 66})"><rect width="64" height="64" fill="hsl(${hue} 60% 80%)"/><circle cx="32" cy="26" r="13" fill="hsl(${hue} 55% 38%)"/><path d="M8 64c2-28 46-28 48 0z" fill="hsl(${hue} 55% 30%)"/></g>`)
const sheetPath = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="262" height="64">${cells.join('')}</svg>`)}`

const art = (column: number): HeroAvatarArt => ({
  alt: `Hero ${column + 1}`,
  seriesName: 'Demo',
  sprite: { sheetPath, cell: { column, row: 0 }, geometry: { cellSize: 64, stride: 66, sheetWidth: 262, sheetHeight: 64 } },
})

export default function Example() {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        {(['xs', 'sm', 'md', 'lg', 'xl'] as const).map((size, column) => (
          <HeroAvatar key={size} size={size} art={art(column % 4)} />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {HERO_AVATAR_LEGACY_ICONS.map((name) => (
          <HeroAvatar key={name} size="md" legacyIcon={name} />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {/* A custom picture that cannot be loaded leaves the series letters. */}
        <HeroAvatar size="lg" previewSrc="data:image/png;base64,broken" art={art(1)} />
        <HeroAvatar size="lg" fallback={<LetterAvatar label="Claude Code" size="lg" />} />
      </div>
    </div>
  )
}
