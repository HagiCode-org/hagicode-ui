import type { HTMLAttributes } from 'react'
import { cn } from './utils.js'

export type LetterAvatarSize = 'icon' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'chat'

type LetterAvatarProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
  label?: string | null
  letters?: string | null
  size?: LetterAvatarSize
  toneClassName?: string
  ariaLabel?: string
  decorative?: boolean
}

const LETTER_FALLBACK = 'AI'
const VALID_CHARACTER_PATTERN = /[\p{L}\p{N}]/u

export const letterAvatarSizeClasses: Record<LetterAvatarSize, string> = {
  icon: 'h-[1.125rem] w-[1.125rem] text-[0.6875rem] tracking-[0.02em]',
  xs: 'h-6 w-6 text-[0.6875rem] tracking-[0.12em]',
  sm: 'h-8 w-8 text-[0.6875rem] tracking-[0.14em]',
  md: 'h-9 w-9 text-[0.75rem] tracking-[0.14em]',
  lg: 'h-10 w-10 text-[0.8125rem] tracking-[0.15em]',
  xl: 'h-[4.5rem] w-[4.5rem] text-[1.5rem] tracking-[0.16em]',
  '2xl': 'h-20 w-20 text-[1.5rem] tracking-[0.18em]',
  chat: 'h-16 w-16 text-[1.25rem] tracking-[0.16em]',
}

const toValidCharacters = (value: string): string[] => Array.from(value).filter((character) => VALID_CHARACTER_PATTERN.test(character))

export function deriveLetterAvatarLetters(label?: string | null, fallbackLetters: string = LETTER_FALLBACK): string {
  const normalizedLabel = label?.trim() ?? ''
  if (normalizedLabel) {
    const words = normalizedLabel
      .split(/[\s/_-]+/)
      .map((segment) => toValidCharacters(segment))
      .filter((segment) => segment.length > 0)

    if (words.length >= 2) {
      return `${words[0][0]}${words[1][0]}`.toUpperCase()
    }

    if (words.length === 1) {
      return words[0].slice(0, 2).join('').toUpperCase()
    }
  }

  const fallbackCharacters = toValidCharacters(fallbackLetters)
  const normalizedFallback = fallbackCharacters.slice(0, 2).join('').toUpperCase()
  return normalizedFallback || LETTER_FALLBACK
}

export function LetterAvatar({ label, letters, size = 'md', toneClassName, ariaLabel, decorative = false, className, title, ...props }: LetterAvatarProps) {
  const resolvedLetters = (letters?.trim() || deriveLetterAvatarLetters(label)).toUpperCase()
  const resolvedAriaLabel = ariaLabel ?? `${label?.trim() || resolvedLetters} avatar`

  return (
    <span
      data-slot="letter-avatar"
      data-letter-avatar={resolvedLetters}
      data-letter-avatar-size={size}
      className={cn(
        'inline-flex shrink-0 select-none items-center justify-center rounded-full font-semibold uppercase leading-none transition-colors',
        letterAvatarSizeClasses[size],
        toneClassName ?? 'bg-muted text-muted-foreground',
        className,
      )}
      role={decorative ? undefined : 'img'}
      aria-hidden={decorative || undefined}
      aria-label={decorative ? undefined : resolvedAriaLabel}
      title={title ?? label ?? resolvedLetters}
      {...props}
    >
      <span aria-hidden="true">{resolvedLetters}</span>
    </span>
  )
}
