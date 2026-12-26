import { Moon, Sprout, Sun, type LucideIcon } from 'lucide-react'
import type { ComponentPropsWithoutRef } from 'react'
import { cn } from './utils.js'

export type ThemeIconToken =
  | 'sun'
  | 'moon'
  | 'sprout'
  | 'spring-night'
  | 'summer-sun'
  | 'summer-night'
  | 'vacation-icecream'
  | 'vacation-firefly'
  | 'autumn-leaf'
  | 'snowflake'
  | 'lantern'
  | 'soccer-ball'
  | 'cyber-chip'
  | 'graduation-cap'
  | 'space-rocket'
  | 'eye-shield'

export type ThemeIconProps = Omit<ComponentPropsWithoutRef<'svg'>, 'children'> & {
  token?: ThemeIconToken
  /** Drawn when there is no token, such as the glyph of a theme's category. */
  glyph?: LucideIcon
  /** Colour of `glyph`. A token glyph is always drawn in the text colour. */
  tint?: string
  size?: number
  /** A decorative glyph is hidden from assistive technology; otherwise `title` is its name. */
  decorative?: boolean
  title?: string
}

type CustomSvgProps = ComponentPropsWithoutRef<'svg'>

// Prefer lucide for single-symbol themes; use inline SVG only for compound or theme-specific shapes.
function SpringNightIcon(props: CustomSvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M15.7 3.8A6.5 6.5 0 0 0 20 12.2a7.5 7.5 0 1 1-4.3-8.4Z" />
      <path d="M12 14.5V20" />
      <path d="M12 16.4c-1.3 0-2.5-.7-3.2-1.9 1.4-.1 2.7.5 3.2 1.5.6-1 1.9-1.6 3.2-1.5-.7 1.2-1.9 1.9-3.2 1.9Z" />
    </svg>
  )
}

function LanternIcon(props: CustomSvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 2.5v2" />
      <path d="M9.5 6.5c0-1.4 1.1-2.5 2.5-2.5s2.5 1.1 2.5 2.5" />
      <path d="M8.5 6.5h7a2 2 0 0 1 2 2V13a5.5 5.5 0 0 1-11 0V8.5a2 2 0 0 1 2-2Z" />
      <path d="M8 10h8" />
      <path d="M8 13h8" />
      <path d="M12 18.5v2" />
      <path d="M10.5 20.5h3" />
    </svg>
  )
}

function SummerSunIcon(props: CustomSvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="16" cy="7" r="3" />
      <path d="M16 1.8v1.3" />
      <path d="M16 10.9v1.3" />
      <path d="m11.2 2.2.9 1" />
      <path d="m19.9 10.8.9 1" />
      <path d="M9.8 7h1.4" />
      <path d="M20.8 7h1.4" />
      <path d="m11.2 11.8.9-1" />
      <path d="m19.9 3.2.9-1" />
      <path d="M3 15.4c1.8-1.3 3.7-1.3 5.5 0s3.7 1.3 5.5 0 3.7-1.3 5.5 0" />
      <path d="M3 19.1c1.8-1.3 3.7-1.3 5.5 0s3.7 1.3 5.5 0 3.7-1.3 5.5 0" />
    </svg>
  )
}

function SummerNightIcon(props: CustomSvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M16.8 3.4A5.7 5.7 0 0 0 20 10.6a6.6 6.6 0 1 1-3.2-7.2Z" />
      <path d="M3 15.2c1.8-1.2 3.6-1.2 5.4 0s3.6 1.2 5.4 0 3.6-1.2 5.4 0" />
      <path d="M3 19c1.8-1.2 3.6-1.2 5.4 0s3.6 1.2 5.4 0 3.6-1.2 5.4 0" />
      <path d="M6.5 6.4h.01" />
      <path d="M8.8 3.8h.01" />
    </svg>
  )
}

function VacationIcecreamIcon(props: CustomSvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 2.5c-1.5 0-3 .8-4 2.3-.7 1-.7 2.3 0 3.3C9 9.6 10.4 10.5 12 10.5s3-.9 4-2.4c.7-1 .7-2.3 0-3.3C15 3.3 13.5 2.5 12 2.5Z" />
      <path d="M9.5 10.5c-1 .6-1.5 1.4-1.5 2.3 0 1.7 1.8 3.2 4 3.2s4-1.5 4-3.2c0-.9-.5-1.7-1.5-2.3" />
      <path d="M10 16l-3.5 5" />
      <path d="M14 16l3.5 5" />
      <path d="M12 16v5.5" />
    </svg>
  )
}

function VacationFireflyIcon(props: CustomSvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 3a6 6 0 0 0-6 6c0 2.5 1.5 4.5 3.5 5.5L12 21l2.5-6.5C16.5 13.5 18 11.5 18 9a6 6 0 0 0-6-6Z" />
      <circle cx="12" cy="9" r="2" />
      <path d="M9.5 4.5l-.5-1.5" />
      <path d="M14.5 4.5l.5-1.5" />
      <path d="M5.5 7l-1.5-.5" />
      <path d="M18.5 7l1.5-.5" />
    </svg>
  )
}

function SoccerBallIcon(props: CustomSvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <circle cx="12" cy="12" r="10" />
      <path d="M7.5 7.5l3 1.5 1.5 3 1.5-3 3-1.5" />
      <path d="M7.5 16.5l3-1.5 1.5-3 1.5 3 3 1.5" />
      <path d="M7.5 12l4.5-3 4.5 3" />
      <path d="M7.5 12l4.5 3 4.5-3" />
    </svg>
  )
}

function CyberChipIcon(props: CustomSvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="7" y="7" width="10" height="10" rx="1.2" />
      <circle cx="12" cy="12" r="1.6" />
      <path d="M12 2.5v3" />
      <path d="M12 18.5v3" />
      <path d="M2.5 12h3" />
      <path d="M18.5 12h3" />
      <path d="M4.8 4.8 7 7" />
      <path d="M17 17l2.2 2.2" />
      <path d="M19.2 4.8 17 7" />
      <path d="M7 17l-2.2 2.2" />
    </svg>
  )
}

function GraduationCapIcon(props: CustomSvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 9l9-4 9 4-9 4-9-4z" />
      <path d="M7 11v4c0 1.1 2.24 2.5 5 2.5s5-1.4 5-2.5v-4" />
      <path d="M21 9v5" />
      <path d="M3 9l9 4 9-4" opacity="0" />
    </svg>
  )
}

function SpaceRocketIcon(props: CustomSvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 2.5c2.4 1.5 3.6 4.2 3.6 7.9 0 2.2-.5 4-1.4 5.6H9.8C8.9 14.4 8.4 12.6 8.4 10.4c0-3.7 1.2-6.4 3.6-7.9Z" />
      <circle cx="12" cy="9.5" r="1.7" />
      <path d="M9.4 17.5 7 19.2l.4-2.8" />
      <path d="M14.6 17.5l2.4 1.7-.4-2.8" />
      <path d="M10.6 20.5c.6.6 1.4.9 1.4.9s.8-.3 1.4-.9" />
      <path d="M9.6 21.8c.4.4.8.6.8.6s.4-.2.8-.6" opacity="0" />
    </svg>
  )
}

function AutumnLeafIcon(props: CustomSvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M5 19c0-7 5-12 14-13" />
      <path d="M5 19c1.5-4 4-6.5 8-8" />
      <path d="M12.5 11.5C14 9 16 7.5 19 6" />
      <path d="M9 14c2-2 5-3.5 8-4" />
      <path d="M14 8c1.5-1 3-1.6 4.5-1.8" />
      <path d="M5 19l3-3" />
    </svg>
  )
}

function SnowflakeIcon(props: CustomSvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 2v20" />
      <path d="M4.2 6.5 19.8 17.5" />
      <path d="M19.8 6.5 4.2 17.5" />
      <path d="M12 5.5 9.5 3.7 12 2l2.5 1.7L12 5.5Z" />
      <path d="M12 18.5 9.5 20.3 12 22l2.5-1.7L12 18.5Z" />
      <path d="M6.6 8.1 4.2 6.5l.6 2.9 2.4-.4Z" />
      <path d="M17.4 15.9l2.4 1.6-.6-2.9-2.4.4Z" />
      <path d="M17.4 8.1l2.4-1.6-.6 2.9-2.4-.4Z" />
      <path d="M6.6 15.9l-2.4 1.6.6-2.9 2.4-.4Z" />
    </svg>
  )
}

function EyeShieldIcon(props: CustomSvgProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M12 2.5 4.5 5.5v6c0 4.6 3.2 8.4 7.5 10 4.3-1.6 7.5-5.4 7.5-10v-6L12 2.5Z" />
      <path d="M7.5 11.5C8.8 10 10.3 9.3 12 9.3s3.2.7 4.5 2.2c-1.3 1.5-2.8 2.2-4.5 2.2s-3.2-.7-4.5-2.2Z" />
      <circle cx="12" cy="11.5" r="1.6" />
    </svg>
  )
}

/** A theme's glyph by its token. Renders nothing with neither a token nor a `glyph`. */
export function ThemeIcon({ token, glyph: Glyph, tint, size = 20, decorative = true, title, className, ...props }: ThemeIconProps) {
  const ariaProps = decorative ? { 'aria-hidden': true, focusable: false } : { 'aria-label': title }

  if (!token) {
    return Glyph ? <Glyph {...ariaProps} {...props} className={cn('shrink-0', className)} style={{ color: tint, ...props.style }} size={size} strokeWidth={1.9} /> : null
  }

  const sharedProps = {
    ...ariaProps,
    ...props,
    className: cn('shrink-0 text-current', className),
    'data-theme-icon-token': token,
  }

  switch (token) {
    case 'sun':
      return <Sun {...sharedProps} size={size} strokeWidth={1.9} />
    case 'moon':
      return <Moon {...sharedProps} size={size} strokeWidth={1.9} />
    case 'sprout':
      return <Sprout {...sharedProps} size={size} strokeWidth={1.9} />
    case 'spring-night':
      return <SpringNightIcon {...sharedProps} width={size} height={size} />
    case 'summer-sun':
      return <SummerSunIcon {...sharedProps} width={size} height={size} />
    case 'summer-night':
      return <SummerNightIcon {...sharedProps} width={size} height={size} />
    case 'vacation-icecream':
      return <VacationIcecreamIcon {...sharedProps} width={size} height={size} />
    case 'vacation-firefly':
      return <VacationFireflyIcon {...sharedProps} width={size} height={size} />
    case 'lantern':
      return <LanternIcon {...sharedProps} width={size} height={size} />
    case 'soccer-ball':
      return <SoccerBallIcon {...sharedProps} width={size} height={size} />
    case 'autumn-leaf':
      return <AutumnLeafIcon {...sharedProps} width={size} height={size} />
    case 'snowflake':
      return <SnowflakeIcon {...sharedProps} width={size} height={size} />
    case 'cyber-chip':
      return <CyberChipIcon {...sharedProps} width={size} height={size} />
    case 'graduation-cap':
      return <GraduationCapIcon {...sharedProps} width={size} height={size} />
    case 'space-rocket':
      return <SpaceRocketIcon {...sharedProps} width={size} height={size} />
    case 'eye-shield':
      return <EyeShieldIcon {...sharedProps} width={size} height={size} />
    default:
      return null
  }
}
