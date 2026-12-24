import { Check, Loader2 } from 'lucide-react'
import { useState, type ComponentProps, type ReactNode } from 'react'
import { deriveLetterAvatarLetters, letterAvatarSizeClasses, type LetterAvatarSize } from './letter-avatar.js'
import { cn } from './utils.js'

export type AgentAvatarSize = LetterAvatarSize

export interface AgentAvatarProps extends Omit<ComponentProps<'span'>, 'children'> {
  /** The agent's name. It labels the avatar and gives the fallback letters. */
  name: string
  imageUrl?: string | null
  size?: AgentAvatarSize
  /** Background and text classes of the fallback disc. */
  toneClassName?: string
  /** Content of the fallback disc instead of the letters; `null` leaves a plain disc. */
  fallback?: ReactNode
  /** Sits beside a visible name, so it is hidden from assistive technology. */
  decorative?: boolean
  ariaLabel?: string
  fitContainer?: boolean
  /** Attributes of the outer element that depend on what it shows. */
  stateAttributes?: { image?: Record<`data-${string}`, string>; fallback?: Record<`data-${string}`, string> }
}

/**
 * The icon of an agent: its image, or a toned disc when there is none or it fails to load. Extra attributes go to the
 * outer element.
 */
export function AgentAvatar({
  name,
  imageUrl,
  size = 'md',
  toneClassName = 'bg-muted text-muted-foreground',
  fallback,
  decorative = false,
  ariaLabel,
  title,
  fitContainer = false,
  stateAttributes,
  className,
  ...props
}: AgentAvatarProps) {
  const url = imageUrl || null
  // The failed URL is remembered until the address changes, so a retry happens only then.
  const [trackedUrl, setTrackedUrl] = useState(url)
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  if (trackedUrl !== url) {
    setTrackedUrl(url)
    setFailedUrl(null)
  }

  const accessibleName = ariaLabel ?? `${name} avatar`
  const shownUrl = url !== null && failedUrl !== url ? url : null
  const shape = cn('inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full', letterAvatarSizeClasses[size], fitContainer && 'h-full w-full')

  if (shownUrl !== null) {
    return (
      <span data-slot="agent-avatar" data-agent-avatar="image" {...props} {...stateAttributes?.image} aria-hidden={decorative || undefined} title={decorative ? undefined : (title ?? name)} className={cn('relative', shape, className)}>
        <img key={shownUrl} src={shownUrl} alt={decorative ? '' : accessibleName} decoding="async" draggable={false} className="h-full w-full object-cover" onError={() => setFailedUrl(shownUrl)} />
      </span>
    )
  }

  return (
    <span
      data-slot="agent-avatar"
      data-agent-avatar="fallback"
      {...props}
      {...stateAttributes?.fallback}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : accessibleName}
      title={title ?? name}
      className={cn(shape, toneClassName, className)}
    >
      {fallback === undefined ? deriveLetterAvatarLetters(name, 'AI') : fallback}
    </span>
  )
}

export type AgentAvatarOverlay = 'queued' | 'completed'

const OVERLAY_CLASSES: Record<AgentAvatarSize, { container: string; icon: string }> = {
  icon: { container: 'h-3.5 w-3.5 -bottom-0.5 -right-0.5', icon: 'h-2 w-2' },
  xs: { container: 'h-3.5 w-3.5 -bottom-0.5 -right-0.5', icon: 'h-2 w-2' },
  sm: { container: 'h-4 w-4 -bottom-0.5 -right-0.5', icon: 'h-2.5 w-2.5' },
  md: { container: 'h-[18px] w-[18px] -bottom-0.5 -right-0.5', icon: 'h-2.5 w-2.5' },
  lg: { container: 'h-5 w-5 -bottom-1 -right-1', icon: 'h-3 w-3' },
  xl: { container: 'h-6 w-6 -bottom-1 -right-1', icon: 'h-3.5 w-3.5' },
  '2xl': { container: 'h-7 w-7 -bottom-1.5 -right-1.5', icon: 'h-4 w-4' },
  chat: { container: 'h-6 w-6 -bottom-1 -right-1', icon: 'h-3.5 w-3.5' },
}

export interface AgentAvatarBadgeProps extends Omit<ComponentProps<'div'>, 'children'> {
  /** The avatar the badge sits on. */
  children: ReactNode
  size?: AgentAvatarSize
  overlay?: AgentAvatarOverlay | null
  fitContainer?: boolean
}

/** Puts a queued or completed mark on the corner of an avatar. */
export function AgentAvatarBadge({ children, size = 'sm', overlay = null, fitContainer = false, className, ...props }: AgentAvatarBadgeProps) {
  const classes = OVERLAY_CLASSES[size]

  return (
    <div className={cn('relative inline-flex shrink-0', fitContainer && 'h-full w-full', className)} {...props}>
      {children}
      {overlay ? (
        <span className={cn('absolute flex items-center justify-center rounded-full border border-background bg-background/95 text-foreground shadow-sm', classes.container)} aria-hidden="true">
          {overlay === 'queued' ? (
            <Loader2 className={cn(classes.icon, 'animate-spin')} data-testid="executor-avatar-queued" />
          ) : (
            <Check className={classes.icon} data-testid="executor-avatar-completed" />
          )}
        </span>
      ) : null}
    </div>
  )
}
