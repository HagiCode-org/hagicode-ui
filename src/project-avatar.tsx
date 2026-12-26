import { useState, type ComponentProps, type ReactNode } from 'react'
import { Avatar, AvatarFallback } from './avatar.js'
import { cn } from './utils.js'

export interface ProjectAvatarImageProps {
  src: string
  className?: string
}

/**
 * The image of a project avatar, laid over its initials. It fills its positioned parent and is clipped to the circle.
 * It draws nothing visible until it has loaded and nothing after it fails, so no broken-image mark is shown. It is
 * decorative: the avatar carries the project's label.
 */
export function ProjectAvatarImage({ src, className }: ProjectAvatarImageProps) {
  // The status belongs to one address: a new one starts again as loading.
  const [loadStatus, setLoadStatus] = useState<{ src: string; status: 'loaded' | 'error' } | null>(null)
  const status = loadStatus?.src === src ? loadStatus.status : 'loading'

  if (status === 'error') {
    return null
  }

  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      draggable={false}
      onLoad={() => setLoadStatus({ src, status: 'loaded' })}
      onError={() => setLoadStatus({ src, status: 'error' })}
      className={cn('absolute inset-0 h-full w-full rounded-full object-cover transition-opacity duration-150', status === 'loaded' ? 'opacity-100' : 'opacity-0', className)}
    />
  )
}

export interface ProjectAvatarProps {
  name: string
  /** The project's colour as six hex digits (`#10B981`). It rings the avatar and tints it behind the initials. */
  color: string
  /** The letters shown without a picture, and beneath an image. */
  initials: string
  /** A picture filling the circle instead of letters, such as a `SpriteIcon` of `size - 4`. It names itself. */
  icon?: ReactNode
  /** A `ProjectAvatarImage` over the initials. */
  image?: ReactNode
  /** Edge length in pixels. */
  size?: number
  className?: string
  /** Accessible name of the image or the initials. */
  label?: string
}

/** A project as a ringed circle: a picture, an uploaded image over the initials, or the initials alone. */
export function ProjectAvatar({ name, color, initials, icon, image, size = 40, className, label }: ProjectAvatarProps) {
  const box = { width: `${size}px`, height: `${size}px`, borderColor: color }
  // Initials scale with the avatar: 14px fits 28px and up, but overflows the ring of a 21px one.
  const text = { backgroundColor: `${color}24`, fontSize: `${Math.min(14, size * 0.5)}px` }

  if (icon) {
    return (
      <div className={cn('rounded-full flex items-center justify-center overflow-hidden border-2', className)} style={box}>
        {icon}
      </div>
    )
  }

  if (image) {
    return (
      <div role="img" aria-label={label ?? `Project ${name}`} className={cn('relative rounded-full flex items-center justify-center overflow-hidden border-2', className)} style={box}>
        <span aria-hidden="true" className="flex h-full w-full items-center justify-center rounded-full text-foreground" style={text}>
          {initials}
        </span>
        {image}
      </div>
    )
  }

  return (
    <Avatar className={cn('border-2 rounded-full', className)} style={box}>
      <AvatarFallback className="flex items-center justify-center text-foreground" aria-label={label ?? `Project ${name}: ${initials}`} style={text}>
        {initials}
      </AvatarFallback>
    </Avatar>
  )
}

/**
 * Holds the avatar drawn before a project's name in a selector. The name is the accessible label, so the avatar is
 * hidden from assistive technology, and its initials stay at the eleven-pixel floor.
 */
export function ProjectSelectorIcon({ className, ...props }: ComponentProps<'span'>) {
  return <span aria-hidden="true" className={cn('inline-flex shrink-0 [&_[data-slot=avatar-fallback]]:text-[0.6875rem]', className)} {...props} />
}
