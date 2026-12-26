import { Star } from 'lucide-react'
import { Button } from './button.js'
import { Popover, PopoverContent, PopoverHeader, PopoverTitle, PopoverTrigger } from './popover.js'

export interface FavoriteListEntry {
  id: string
  name: string
  createdAt?: string | null
}

export interface FavoritesListPopoverProps {
  favorites: readonly FavoriteListEntry[]
  loading?: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
  onLoad: (favoriteId: string) => void
  onDelete: (favoriteId: string) => void
  triggerLabel: string
  title: string
  emptyLabel: string
  loadingLabel?: string
  loadLabel?: string
  deleteLabel?: string
  /** Words the age of a favorite, such as "3 days ago" */
  formatCreatedAt?: (createdAt: string) => string
  /** Prefix of the `data-testid` values */
  testIdPrefix?: string
}

/** A trigger and the list of saved setups behind it: each row loads one, with its own delete button. */
export function FavoritesListPopover({
  favorites,
  loading = false,
  open,
  onOpenChange,
  onLoad,
  onDelete,
  triggerLabel,
  title,
  emptyLabel,
  loadingLabel = 'Loading...',
  loadLabel = 'Load',
  deleteLabel = 'Delete',
  formatCreatedAt = (createdAt) => new Date(createdAt).toLocaleDateString(),
  testIdPrefix = 'saved',
}: FavoritesListPopoverProps) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button type="button" variant="default" size="default" aria-label={triggerLabel} className="" data-testid={`${testIdPrefix}-load-favorite-trigger`}>
          <Star className="hidden h-4 w-4" aria-hidden="true" />
          <span className="">{triggerLabel}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[min(24rem,calc(100vw-2rem))] p-0" data-testid={`${testIdPrefix}-favorites-popover`}>
        <PopoverHeader className="border-b border-border/60 px-3 py-3">
          <PopoverTitle>{title}</PopoverTitle>
        </PopoverHeader>
        <div className="max-h-80 overflow-y-auto px-3 py-3">
          {loading ? <p className="text-sm text-muted-foreground">{loadingLabel}</p> : null}
          {!loading && favorites.length === 0 ? (
            <p className="text-sm text-muted-foreground" data-testid={`${testIdPrefix}-favorites-empty`}>
              {emptyLabel}
            </p>
          ) : null}
          {!loading ? (
            <div className="space-y-2">
              {favorites.map((favorite) => (
                <button
                  type="button"
                  key={favorite.id}
                  className="flex w-full items-center justify-between gap-3 rounded-lg border border-border/60 bg-background px-3 py-2 text-left transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  data-testid={`${testIdPrefix}-favorite-item-${favorite.id}`}
                  aria-label={`${loadLabel} ${favorite.name}`}
                  onClick={() => onLoad(favorite.id)}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{favorite.name}</p>
                    <p className="text-xs text-muted-foreground">{favorite.createdAt ? formatCreatedAt(favorite.createdAt) : ''}</p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    className=""
                    data-testid={`${testIdPrefix}-favorite-delete-${favorite.id}`}
                    onClick={(event) => {
                      event.stopPropagation()
                      onDelete(favorite.id)
                    }}
                  >
                    {deleteLabel}
                  </Button>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </PopoverContent>
    </Popover>
  )
}
