import { forwardRef, memo, useCallback, useEffect, useRef, type CSSProperties, type MutableRefObject, type ReactNode, type Ref } from 'react'
import { Ban, Check } from 'lucide-react'
import type { HeroAvatarSize } from './hero-avatar.js'
import { noteHeroActivation, playHeroLock } from './hero-commit-motion.js'
import { HeroSelectionCardContent, type HeroSelectionCardContentProps } from './hero-selection-card-content.js'
import { COMPACT_HERO_CARD_WIDTH } from './hero-selection-card-layout.js'
import { Spinner } from './spinner.js'
import { cn } from './utils.js'

export type { HeroSelectionCardBadge, HeroSelectionCardLayout, HeroSelectionCardVariant } from './hero-selection-card-content.js'

/** The size and classes the card asks of the avatar it frames. */
export interface HeroSelectionCardAvatarFrame {
  size: HeroAvatarSize
  className: string
}

export interface HeroSelectionCardProps extends HeroSelectionCardContentProps {
  heroId?: string | null
  /** Draws the avatar. It is not called while the card is loading. */
  renderAvatar: (frame: HeroSelectionCardAvatarFrame) => ReactNode
  /** Draws a mark on the avatar's corner, such as the icon of the agent behind the hero. Not called while loading. */
  renderCornerBadge?: (frame: Pick<HeroSelectionCardAvatarFrame, 'size'>) => ReactNode
  footer?: ReactNode
  avatarOverlay?: ReactNode
  avatarSize?: HeroAvatarSize
  selected?: boolean
  /**
   * The hero is being used right now. The card keeps the selected look and presses in once, even while the app
   * disables every card for the length of the request.
   */
  committed?: boolean
  /**
   * Marks the card as the default (`default`), the Ctrl/⌘+Enter target (`quick-submit`), or both. The card takes a
   * resting tint and ring and plays one arrival when the mark appears (`hero-spotlight.css`).
   */
  spotlight?: 'default' | 'quick-submit' | 'both' | null
  disabled?: boolean
  loading?: boolean
  muteAvatar?: boolean
  ariaLabel?: string
  className?: string
  style?: CSSProperties
  avatarClassName?: string
  testId?: string
  /** Anchor of a demo tour. Set on the button only. */
  'data-tour'?: string
  /** Label of the loading spinner. */
  loadingLabel?: string
  /** With it the card is a toggle button; without it, a plain frame. */
  onClick?: () => void
}

const avatarSizeByLayout = {
  stacked: 'xl',
  inline: 'thumbnail',
} as const

const avatarPlaceholderClassBySize: Partial<Record<HeroAvatarSize, string>> = {
  sm: 'h-8 w-8',
  md: 'h-9 w-9',
  lg: 'h-10 w-10',
  thumbnail: 'h-16 w-16',
  xl: 'h-[4.5rem] w-[4.5rem]',
  '2xl': 'h-20 w-20',
}

const HeroSelectionCardBase = forwardRef<HTMLButtonElement | HTMLDivElement, HeroSelectionCardProps>(function HeroSelectionCard(
  {
    heroId,
    name,
    renderAvatar,
    renderCornerBadge,
    variant,
    layout = 'stacked',
    subtitle,
    tips,
    secondaryLabel,
    badge,
    customContent,
    footer,
    avatarOverlay,
    singleLineName = false,
    avatarSize,
    selected = false,
    committed = false,
    spotlight = null,
    disabled = false,
    loading = false,
    muteAvatar = false,
    ariaLabel,
    className,
    style,
    contentClassName,
    avatarClassName,
    testId,
    'data-tour': dataTour,
    loadingLabel,
    onClick,
  }: HeroSelectionCardProps,
  ref,
) {
  const interactive = typeof onClick === 'function'
  const showSelected = selected || committed
  const showDisabled = disabled && !committed
  const localRef = useRef<HTMLButtonElement | HTMLDivElement | null>(null)
  const setRefs = useCallback(
    (node: HTMLButtonElement | HTMLDivElement | null) => {
      localRef.current = node
      if (typeof ref === 'function') {
        ref(node as HTMLButtonElement & HTMLDivElement)
      } else if (ref) {
        ;(ref as MutableRefObject<HTMLButtonElement | HTMLDivElement | null>).current = node
      }
    },
    [ref],
  )
  useEffect(() => {
    if (committed && localRef.current) {
      playHeroLock(localRef.current)
    }
  }, [committed])
  const isInline = layout === 'inline'
  // The compact card is narrower than the stacked 'xl' avatar plus padding, which would clip it.
  const isCompactCard = style?.width === COMPACT_HERO_CARD_WIDTH
  const effectiveAvatarSize = avatarSize ?? (isCompactCard && layout === 'stacked' ? 'thumbnail' : avatarSizeByLayout[layout])
  const avatarClassNames = cn(effectiveAvatarSize === 'xl' ? 'h-[4.5rem] w-[4.5rem]' : undefined, effectiveAvatarSize === '2xl' ? 'h-20 w-20' : undefined)

  const rootClassName = cn(
    'group relative min-w-0 w-full overflow-hidden rounded-[1.15rem] border border-border/70 bg-background/95 p-2 shadow-[0_14px_28px_-24px_var(--fx-ink-shadow-35)] transition',
    interactive ? 'cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/60' : undefined,
    !disabled && !showSelected && interactive ? 'hover:border-primary/45 hover:bg-muted/25' : undefined,
    showSelected ? 'border-primary bg-primary/5 ring-2 ring-primary/20' : undefined,
    showDisabled ? 'cursor-not-allowed opacity-65' : undefined,
    committed ? 'cursor-progress' : undefined,
    className,
  )

  const cardBody = (
    <>
      <div className="absolute right-2 top-2 z-10 flex h-5 w-5 items-center justify-center rounded-full border border-border/60 bg-background/90 text-muted-foreground">
        {loading ? (
          <Spinner label={loadingLabel} className="h-4 w-4" data-testid="hero-selection-card-loading" />
        ) : showDisabled ? (
          <Ban className="h-3.5 w-3.5" aria-hidden="true" />
        ) : showSelected ? (
          <Check className="h-3.5 w-3.5 text-primary-text" aria-hidden="true" />
        ) : (
          <span className="h-2 w-2 rounded-full bg-border" aria-hidden="true" />
        )}
      </div>

      <div className={cn('flex gap-2', isInline ? 'min-w-0 items-start text-left' : 'flex-col items-center text-center')}>
        <div
          data-hero-commit-avatar=""
          className={cn('relative shrink-0 rounded-[0.95rem] border border-border/60 bg-muted/15 p-[3px] shadow-sm', muteAvatar ? 'grayscale opacity-60' : undefined, avatarClassName)}
        >
          {loading ? (
            <div className={cn('flex items-center justify-center rounded-[0.9rem] bg-muted/40', avatarPlaceholderClassBySize[effectiveAvatarSize])}>
              <Spinner label={loadingLabel} className="h-5 w-5" />
            </div>
          ) : (
            renderAvatar({ size: effectiveAvatarSize, className: avatarClassNames })
          )}
          {avatarOverlay}
          {loading ? null : renderCornerBadge?.({ size: effectiveAvatarSize })}
        </div>

        <HeroSelectionCardContent
          variant={variant}
          layout={layout}
          name={name}
          subtitle={subtitle}
          tips={tips}
          secondaryLabel={secondaryLabel}
          badge={badge}
          customContent={customContent}
          singleLineName={singleLineName}
          contentClassName={contentClassName}
        />
      </div>

      {footer ? <div className="mt-2">{footer}</div> : null}
    </>
  )

  return interactive ? (
    <button
      ref={setRefs as Ref<HTMLButtonElement>}
      type="button"
      aria-label={ariaLabel ?? name}
      aria-pressed={selected}
      aria-disabled={disabled}
      disabled={disabled}
      data-testid={testId}
      data-variant={variant}
      data-layout={layout}
      data-avatar-size={effectiveAvatarSize}
      data-selected={selected ? 'true' : 'false'}
      data-hero-id={heroId ?? undefined}
      data-hero-committed={committed ? '' : undefined}
      data-tour={dataTour}
      aria-busy={committed || undefined}
      data-hero-spotlight={spotlight ?? undefined}
      data-disabled-avatar={muteAvatar ? 'true' : 'false'}
      className={rootClassName}
      style={style}
      onClick={
        disabled
          ? undefined
          : (event) => {
              noteHeroActivation(event.currentTarget)
              onClick()
            }
      }
    >
      {cardBody}
    </button>
  ) : (
    <div
      ref={setRefs as Ref<HTMLDivElement>}
      aria-label={ariaLabel ?? name}
      data-testid={testId}
      data-variant={variant}
      data-layout={layout}
      data-avatar-size={effectiveAvatarSize}
      data-selected={selected ? 'true' : 'false'}
      data-hero-id={heroId ?? undefined}
      data-disabled-avatar={muteAvatar ? 'true' : 'false'}
      className={rootClassName}
      style={style}
    >
      {cardBody}
    </div>
  )
})

HeroSelectionCardBase.displayName = 'HeroSelectionCard'

/** The card a hero is picked with: its avatar, its text and its selected, disabled, loading and spotlight states. */
export const HeroSelectionCard = memo(HeroSelectionCardBase)
