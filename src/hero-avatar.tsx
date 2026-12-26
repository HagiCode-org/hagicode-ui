import { Bot, Flame, ScrollText, Shield, Sparkles, Swords, WandSparkles, Wind, Workflow, type LucideIcon } from 'lucide-react'
import { memo, useEffect, useState, type ReactNode } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from './avatar.js'
import { HeroAvatarSpriteImage, type HeroAvatarSprite } from './hero-avatar-sprite-image.js'
import { cn } from './utils.js'

/** The avatar box and the glyph inside it, per size. */
export const heroAvatarSizeMap = {
  xs: { avatar: 'h-6 w-6', icon: 'h-3.5 w-3.5' },
  sm: { avatar: 'h-8 w-8', icon: 'h-4 w-4' },
  md: { avatar: 'h-9 w-9', icon: 'h-[18px] w-[18px]' },
  lg: { avatar: 'h-10 w-10', icon: 'h-5 w-5' },
  thumbnail: { avatar: 'h-16 w-16', icon: 'h-7 w-7' },
  xl: { avatar: 'h-[4.5rem] w-[4.5rem]', icon: 'h-9 w-9' },
  '2xl': { avatar: 'h-20 w-20', icon: 'h-10 w-10' },
  chat: { avatar: 'h-16 w-16', icon: 'h-8 w-8' },
} as const

export type HeroAvatarSize = keyof typeof heroAvatarSizeMap

const legacyIcons = {
  shield: { icon: Shield, label: 'Shield hero icon', className: 'bg-slate-900/90 text-[var(--fx-white)] dark:bg-slate-200 dark:text-slate-900' },
  sword: { icon: Swords, label: 'Sword hero icon', className: 'bg-sky-500/15 text-sky-800 dark:bg-sky-400/20 dark:text-sky-200' },
  sparkles: { icon: Sparkles, label: 'Sparkles hero icon', className: 'bg-emerald-500/15 text-emerald-800 dark:bg-emerald-400/20 dark:text-emerald-200' },
  'wand-sparkles': { icon: WandSparkles, label: 'Wand hero icon', className: 'bg-amber-500/15 text-amber-800 dark:bg-amber-400/20 dark:text-amber-200' },
  bot: { icon: Bot, label: 'Bot hero icon', className: 'bg-fuchsia-500/15 text-fuchsia-800 dark:bg-fuchsia-400/20 dark:text-fuchsia-200' },
  flame: { icon: Flame, label: 'Flame hero icon', className: 'bg-rose-500/15 text-rose-800 dark:bg-rose-400/20 dark:text-rose-200' },
  scroll: { icon: ScrollText, label: 'Scroll hero icon', className: 'bg-indigo-500/15 text-indigo-700 dark:bg-indigo-400/20 dark:text-indigo-200' },
  wind: { icon: Wind, label: 'Wind hero icon', className: 'bg-cyan-500/15 text-cyan-800 dark:bg-cyan-400/20 dark:text-cyan-200' },
  workflow: { icon: Workflow, label: 'Workflow hero icon', className: 'bg-violet-500/15 text-violet-700 dark:bg-violet-400/20 dark:text-violet-200' },
} satisfies Record<string, { icon: LucideIcon; label: string; className: string }>

export type HeroAvatarLegacyIcon = keyof typeof legacyIcons

/** The names of the built-in glyph avatars. */
export const HERO_AVATAR_LEGACY_ICONS = Object.keys(legacyIcons) as HeroAvatarLegacyIcon[]

/** The built-in picture of an avatar, already resolved by the app: a sprite cell, or an image file. */
export interface HeroAvatarArt {
  alt: string
  /** The series the picture belongs to. Its first two characters stand in when the picture cannot be loaded. */
  seriesName: string
  assetPath?: string
  sprite?: HeroAvatarSprite
}

export interface HeroAvatarProps {
  art?: HeroAvatarArt | null
  /** A custom picture. It replaces `art`. */
  previewSrc?: string | null
  /** Name of a glyph avatar, used when there is no picture. An unknown name shows `fallback`. */
  legacyIcon?: string | null
  /** Drawn when there is no picture and no glyph, such as the icon of the agent behind the hero. */
  fallback?: ReactNode
  size?: HeroAvatarSize
  fitContainer?: boolean
  className?: string
  ariaLabel?: string
  title?: string
  /** Name of a custom picture without `art`. */
  customLabel?: string
  customFallbackText?: string
  legacyIconLabels?: Partial<Record<HeroAvatarLegacyIcon, string>>
}

const PICTURE_CLASS_NAME = 'overflow-hidden bg-transparent ring-1 ring-foreground/10 dark:ring-[color-mix(in_oklab,var(--foreground)_12%,transparent)]'
const MONOGRAM_CLASS_NAME = 'bg-muted text-[0.6875rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground'

/**
 * The frame of a hero's avatar: a custom picture, else the built-in art (a sprite cell or an image), else a glyph, else
 * whatever the app passes as `fallback`. A picture that cannot be loaded leaves its letters. The custom picture's
 * `onError` path does not run in a browser, because Radix mounts an avatar image only once it has loaded.
 */
export const HeroAvatar = memo(function HeroAvatar({
  art,
  previewSrc,
  legacyIcon,
  fallback = null,
  size = 'md',
  fitContainer = false,
  className,
  ariaLabel,
  title,
  customLabel = 'Custom hero avatar',
  customFallbackText = 'CU',
  legacyIconLabels,
}: HeroAvatarProps) {
  const [didPreviewFail, setDidPreviewFail] = useState(false)
  const [didSheetFail, setDidSheetFail] = useState(false)
  const sizeConfig = heroAvatarSizeMap[size]
  const fitClassName = fitContainer ? 'h-full w-full' : undefined
  const resolvedPreviewSrc = previewSrc?.trim() || null
  const sprite = resolvedPreviewSrc && !didPreviewFail ? undefined : art?.sprite
  const sheetPath = sprite?.sheetPath ?? null

  useEffect(() => {
    setDidPreviewFail(false)
  }, [resolvedPreviewSrc])

  useEffect(() => {
    setDidSheetFail(false)
  }, [sheetPath])

  if (art) {
    const assetPath = didPreviewFail ? art.assetPath : (resolvedPreviewSrc ?? art.assetPath)
    return (
      <Avatar className={cn(sizeConfig.avatar, fitClassName, PICTURE_CLASS_NAME, className)} aria-label={ariaLabel ?? art.alt} title={title ?? art.alt}>
        {sprite ? (
          !didSheetFail ? (
            <HeroAvatarSpriteImage sprite={sprite} alt={art.alt} onError={() => setDidSheetFail(true)} />
          ) : null
        ) : assetPath ? (
          <AvatarImage
            src={assetPath}
            alt={art.alt}
            loading="lazy"
            decoding="async"
            onError={() => {
              if (resolvedPreviewSrc && !didPreviewFail) {
                setDidPreviewFail(true)
              }
            }}
          />
        ) : null}
        {!sprite || didSheetFail ? <AvatarFallback className={MONOGRAM_CLASS_NAME}>{art.seriesName.slice(0, 2)}</AvatarFallback> : null}
      </Avatar>
    )
  }

  if (resolvedPreviewSrc && !didPreviewFail) {
    const label = ariaLabel ?? title ?? customLabel
    return (
      <Avatar className={cn(sizeConfig.avatar, fitClassName, PICTURE_CLASS_NAME, className)} aria-label={label} title={title ?? customLabel}>
        <AvatarImage src={resolvedPreviewSrc} alt={label} loading="lazy" decoding="async" onError={() => setDidPreviewFail(true)} />
        <AvatarFallback className={MONOGRAM_CLASS_NAME}>{customFallbackText}</AvatarFallback>
      </Avatar>
    )
  }

  const glyphName = legacyIcon?.trim()
  if (glyphName && Object.hasOwn(legacyIcons, glyphName)) {
    const glyph = legacyIcons[glyphName as HeroAvatarLegacyIcon]
    const Icon = glyph.icon
    const label = legacyIconLabels?.[glyphName as HeroAvatarLegacyIcon] ?? glyph.label
    return (
      <Avatar className={cn(sizeConfig.avatar, fitClassName, className)} aria-label={ariaLabel ?? label} title={title ?? label}>
        <AvatarFallback className={cn('transition-colors', glyph.className)}>
          <Icon className={sizeConfig.icon} />
        </AvatarFallback>
      </Avatar>
    )
  }

  return fallback
})
