import { cn } from './utils.js'

/** One cell of an avatar sprite sheet: where the sheet is, which cell, and the sheet's pixel geometry. */
export interface HeroAvatarSprite {
  sheetPath: string
  cell: { column: number; row: number }
  geometry: { cellSize: number; stride: number; sheetWidth: number; sheetHeight: number }
}

export interface HeroAvatarSpriteImageProps {
  sprite: HeroAvatarSprite
  alt: string
  className?: string
  onError?: () => void
}

/**
 * Shows one avatar cell of a series sprite sheet. The sheet is drawn at cell scale, so one cell fills the frame, and
 * it is moved by percentages of its own box so the gutter arithmetic holds at any frame size.
 */
export function HeroAvatarSpriteImage({ sprite, alt, className, onError }: HeroAvatarSpriteImageProps) {
  const { sheetPath, cell, geometry } = sprite
  const sheetWidthInCells = (geometry.sheetWidth / geometry.cellSize) * 100
  const sheetHeightInCells = (geometry.sheetHeight / geometry.cellSize) * 100
  const offsetX = ((cell.column * geometry.stride) / geometry.sheetWidth) * 100
  const offsetY = ((cell.row * geometry.stride) / geometry.sheetHeight) * 100

  return (
    <span role="img" aria-label={alt} className={cn('relative block h-full w-full overflow-hidden', className)}>
      <img
        src={sheetPath}
        alt=""
        loading="lazy"
        decoding="async"
        draggable={false}
        onError={onError}
        className="pointer-events-none absolute left-0 top-0 max-w-none select-none"
        style={{
          width: `${sheetWidthInCells}%`,
          height: `${sheetHeightInCells}%`,
          transform: `translate(-${offsetX}%, -${offsetY}%)`,
        }}
      />
    </span>
  )
}
