import type { ReactNode, RefCallback } from 'react'
import { HeroAvatarThumbnailTile, type HeroAvatarPreview, type HeroAvatarTileMedia } from './hero-avatar-thumbnail-tile.js'
import { cn } from './utils.js'

export interface AvatarPreviewItem {
  id: string
  title: string
  preview?: HeroAvatarPreview | null
}

export interface AvatarPreviewGridProps<Item extends AvatarPreviewItem = AvatarPreviewItem> {
  items: readonly Item[]
  renderAvatar: (item: Item, media: HeroAvatarTileMedia) => ReactNode
  /** Two columns instead of five. */
  compact?: boolean
  emphasized?: boolean
  previewEnabled?: boolean
}

/** A grid of avatar tiles to look at, not to pick from. Nothing is drawn for an empty list. */
export function AvatarPreviewGrid<Item extends AvatarPreviewItem>({ items, renderAvatar, compact = false, emphasized = false, previewEnabled = false }: AvatarPreviewGridProps<Item>) {
  if (!items.length) {
    return null
  }

  return (
    <div className={cn('grid', compact ? 'grid-cols-2 gap-2.5' : 'grid-cols-5 gap-2.5')}>
      {items.map((item) => (
        <HeroAvatarThumbnailTile
          key={item.id}
          interactive={false}
          previewDisabled={!previewEnabled}
          preview={item.preview}
          title={item.title}
          renderAvatar={(media) => renderAvatar(item, media)}
          className={cn('rounded-2xl border border-border/70 bg-background/85', compact ? (emphasized ? 'p-2' : 'p-1.5') : emphasized ? 'p-2.5' : 'p-1.5')}
        />
      ))}
    </div>
  )
}

export interface AvatarSeriesCardProps<Item extends AvatarPreviewItem = AvatarPreviewItem> {
  /** The series' name. It labels the card; the card draws no text of its own. */
  label: string
  /** The avatars of the series. The first four make the cover. */
  items: readonly Item[]
  renderAvatar: (item: Item, media: HeroAvatarTileMedia) => ReactNode
  selected: boolean
  disabled?: boolean
  /** Set for a series that cannot be chosen; the card is then inert and shows this text. */
  unavailableReason?: string | null
  /** Optional content under the cover, such as a name and count. */
  footer?: ReactNode
  measureRef?: RefCallback<HTMLButtonElement>
  onSelect: () => void
}

/** An avatar series as one selectable card with a cover of up to four avatars. */
export function AvatarSeriesCard<Item extends AvatarPreviewItem>({
  label,
  items,
  renderAvatar,
  selected,
  disabled = false,
  unavailableReason = null,
  footer,
  measureRef,
  onSelect,
}: AvatarSeriesCardProps<Item>) {
  return (
    <button
      ref={measureRef}
      type="button"
      disabled={disabled || Boolean(unavailableReason)}
      aria-disabled={disabled || Boolean(unavailableReason) || undefined}
      aria-pressed={selected}
      aria-label={label}
      className={cn(
        'flex min-h-[7.5rem] cursor-pointer flex-col rounded-2xl border border-border/70 bg-background/90 p-3 text-left text-foreground transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60 disabled:cursor-not-allowed disabled:opacity-60',
        selected ? 'border-primary bg-primary/5 shadow-sm ring-2 ring-primary/20' : '',
      )}
      onClick={onSelect}
    >
      <div className="flex h-full flex-col">
        <AvatarPreviewGrid items={items.slice(0, 4)} renderAvatar={renderAvatar} compact emphasized previewEnabled />
        {unavailableReason ? <span className="mt-2 text-xs text-muted-foreground">{unavailableReason}</span> : null}
        {footer ? <div className="mt-2">{footer}</div> : null}
      </div>
    </button>
  )
}
