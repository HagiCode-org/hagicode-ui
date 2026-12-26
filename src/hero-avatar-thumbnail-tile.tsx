import { useEffect, useRef, useState, type ReactNode } from 'react'
import { HoverCard, HoverCardContent, HoverCardTrigger } from './hover-card.js'
import { cn } from './utils.js'

export const HERO_AVATAR_PREVIEW_OPEN_DELAY_MS = 1000

const PREVIEW_SIDE_OFFSET = 10
const PREVIEW_CLOSE_DELAY_MS = 120
const MEDIA_MOTION_CLASS_NAME = 'transition-transform duration-200 ease-out group-hover:scale-[1.06] group-focus-visible:scale-[1.06] group-data-[selected=true]:scale-[1.03]'

/** The texts of the preview card. The app resolves and translates them. */
export interface HeroAvatarPreview {
  /** Falls back to the tile's `title`. */
  title?: string
  subtitle?: string | null
  summary?: string | null
  stableId?: string | null
  footer?: ReactNode
}

/**
 * Where an avatar is drawn: `resting` in the tile (the place to load it lazily), `detail` in the tile after a hover or
 * focus has lasted, and `preview` in the preview card. Spread the rest onto the avatar.
 */
export interface HeroAvatarTileMedia {
  slot: 'resting' | 'detail' | 'preview'
  size: 'thumbnail'
  fitContainer: true
  className: string
}

export interface HeroAvatarThumbnailTileProps {
  title: string
  renderAvatar: (media: HeroAvatarTileMedia) => ReactNode
  /** Without it the tile opens no preview card. */
  preview?: HeroAvatarPreview | null
  selected?: boolean
  disabled?: boolean
  /** A tile inside another control is not a button of its own. */
  interactive?: boolean
  previewDisabled?: boolean
  className?: string
  avatarClassName?: string
  previewContentClassName?: string
  onClick?: () => void
  'aria-label'?: string
}

const baseTileClassName = (interactive: boolean, selected: boolean, disabled: boolean) =>
  cn(
    'group relative flex aspect-square items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-background/90 p-1.5 transition-all duration-200',
    interactive && 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60',
    disabled && 'cursor-not-allowed opacity-45',
    !disabled && interactive && !selected && 'hover:z-10 hover:border-primary/40 hover:bg-muted/40 hover:shadow-lg',
    selected ? 'border-primary bg-primary/5 shadow-sm ring-2 ring-primary/30' : undefined,
  )

/** A square avatar choice, with a larger picture and its description in a card after a resting hover. */
export function HeroAvatarThumbnailTile({
  title,
  renderAvatar,
  preview,
  selected = false,
  disabled = false,
  interactive = true,
  previewDisabled = false,
  className,
  avatarClassName,
  previewContentClassName,
  onClick,
  'aria-label': ariaLabel,
}: HeroAvatarThumbnailTileProps) {
  const canPreview = !disabled && !previewDisabled && preview != null
  const tileClassName = cn(baseTileClassName(interactive, selected, disabled), className)
  const [isHoverDetailActive, setIsHoverDetailActive] = useState(false)
  const openTimerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current)
      }
    }
  }, [])

  const scheduleHoverDetailOpen = () => {
    if (!canPreview || isHoverDetailActive) {
      return
    }

    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current)
    }

    openTimerRef.current = window.setTimeout(() => {
      setIsHoverDetailActive(true)
      openTimerRef.current = null
    }, HERO_AVATAR_PREVIEW_OPEN_DELAY_MS)
  }

  const scheduleHoverDetailClose = () => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current)
      openTimerRef.current = null
    }
  }

  const tileContent = (
    <div data-hero-avatar-thumbnail-media={isHoverDetailActive ? 'detail' : 'thumbnail'} className="h-full w-full rounded-[inherit]">
      {isHoverDetailActive
        ? renderAvatar({ slot: 'detail', size: 'thumbnail', fitContainer: true, className: cn('h-full w-full rounded-[inherit]', MEDIA_MOTION_CLASS_NAME, avatarClassName) })
        : renderAvatar({ slot: 'resting', size: 'thumbnail', fitContainer: true, className: cn(MEDIA_MOTION_CLASS_NAME, avatarClassName) })}
    </div>
  )

  const tileProps = {
    'data-hero-avatar-thumbnail-tile': '',
    'data-selected': selected ? 'true' : 'false',
    ...(interactive ? { 'aria-pressed': selected } : {}),
    'aria-label': ariaLabel ?? title,
    title,
    className: tileClassName,
    onMouseEnter: scheduleHoverDetailOpen,
    onMouseLeave: scheduleHoverDetailClose,
    onFocus: scheduleHoverDetailOpen,
    onBlur: scheduleHoverDetailClose,
  }

  const tile = interactive ? (
    <button type="button" disabled={disabled} {...tileProps} onClick={onClick}>
      {tileContent}
    </button>
  ) : (
    <div {...tileProps}>{tileContent}</div>
  )

  if (!canPreview) {
    return tile
  }

  return (
    <HoverCard openDelay={HERO_AVATAR_PREVIEW_OPEN_DELAY_MS} closeDelay={PREVIEW_CLOSE_DELAY_MS}>
      <HoverCardTrigger asChild>{tile}</HoverCardTrigger>
      <HoverCardContent side="right" align="start" sideOffset={PREVIEW_SIDE_OFFSET} className={cn('w-[min(24rem,calc(100vw-1.5rem))] space-y-3 p-0', previewContentClassName)}>
        <div className="space-y-3 p-3">
          <div className="rounded-[1.5rem] border border-border/70 bg-[radial-gradient(circle_at_top,_var(--fx-blue-12),_transparent_52%),linear-gradient(180deg,_var(--fx-gloss-96),_var(--fx-slate-50-88))] p-3 shadow-sm dark:bg-[radial-gradient(circle_at_top,_var(--fx-blue-16),_transparent_48%),linear-gradient(180deg,_var(--fx-ink-96),_var(--fx-ink-84))]">
            <div className="rounded-[1.2rem] border border-[color-mix(in_oklab,var(--card)_60%,transparent)] bg-[color-mix(in_oklab,var(--card)_70%,transparent)] p-2 shadow-inner dark:border-[color-mix(in_oklab,var(--foreground)_10%,transparent)] dark:bg-slate-950/40">
              <div className="aspect-square w-full">{renderAvatar({ slot: 'preview', size: 'thumbnail', fitContainer: true, className: 'rounded-[1rem]' })}</div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="space-y-1">
              <div className="text-sm font-semibold text-foreground">{preview.title ?? title}</div>
              {preview.subtitle ? <div className="text-xs font-medium text-muted-foreground">{preview.subtitle}</div> : null}
            </div>

            {preview.summary ? <p className="text-xs leading-5 text-muted-foreground">{preview.summary}</p> : null}

            {preview.stableId ? <div className="rounded-xl border border-border/70 bg-muted/20 px-2.5 py-2 font-mono text-[0.6875rem] leading-5 text-muted-foreground">{preview.stableId}</div> : null}

            {preview.footer}
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}
