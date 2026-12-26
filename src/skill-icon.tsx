import { useState } from 'react'
import { LetterAvatar, type LetterAvatarSize } from './letter-avatar.js'
import { cn } from './utils.js'

export type SkillIconProps = {
  /** The skill or kit name. It is the alternative the letters are taken from; the picture itself is decorative next to the name. */
  name: string
  /** The `data:image/...;base64,...` URI the server publishes. Absent for a skill with no picture. */
  icon?: string | null
  className?: string
  /** The `data-slot` of the picture, so a caller keeps its own hook for styles and tests. */
  slot?: string
  /** The size of the picture and of its letter fallback. Defaults to the 24px row size. */
  size?: Extract<LetterAvatarSize, 'xs' | 'sm' | 'md' | 'lg'>
}

const IMAGE_SIZE_CLASS = { xs: 'size-6', sm: 'size-8', md: 'size-9', lg: 'size-10' } as const

/**
 * The picture of a skill, shown beside its name. The picture comes from the server as it is; the client draws none. A skill with
 * no picture, and a picture that fails to load, show the first letters of the name instead, so every row keeps the same width.
 */
export function SkillIcon({ name, icon, className, slot = 'skill-icon', size = 'xs' }: SkillIconProps) {
  // The failed source is remembered, not a flag, so a skill whose picture changes later gets its picture tried again.
  const [failedIcon, setFailedIcon] = useState<string | null>(null)

  if (icon && icon !== failedIcon) {
    return (
      <img
        src={icon}
        alt=""
        aria-hidden="true"
        draggable={false}
        data-slot={slot}
        className={cn(IMAGE_SIZE_CLASS[size], 'shrink-0 rounded-md object-cover', className)}
        onError={() => setFailedIcon(icon)}
      />
    )
  }

  return <LetterAvatar label={name} size={size} decorative className={cn('shrink-0 rounded-md', className)} />
}

export type SkillKitIconProps = Omit<SkillIconProps, 'slot'>

/**
 * The picture of a Skill Kit, shown beside its name. It comes from the server as it is; the client draws none. A kit with no
 * icon, and a picture that fails to load, show the first letters of the name instead.
 */
export function SkillKitIcon({ className, ...props }: SkillKitIconProps) {
  // The letter avatar is 24px wide and its letter spacing is meant for Latin initials; two CJK characters would wrap inside it.
  return <SkillIcon {...props} className={cn('whitespace-nowrap tracking-normal', className)} slot="skill-kit-icon" />
}
