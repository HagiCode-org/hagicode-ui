import { memo, useEffect, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import { Accessibility, Bug, Coffee, Crosshair, Droplet, Eye, Footprints, MonitorX, MoonStar, ShieldAlert, type LucideIcon } from 'lucide-react'
import { cn } from './utils.js'

const GLYPHS = {
  droplet: Droplet,
  'monitor-x': MonitorX,
  crosshair: Crosshair,
  accessibility: Accessibility,
  eye: Eye,
  'shield-alert': ShieldAlert,
  footprints: Footprints,
  coffee: Coffee,
  bug: Bug,
  'moon-star': MoonStar,
} satisfies Record<string, LucideIcon>

/** The glyphs a level can be shown in. */
export type DropletGlyph = keyof typeof GLYPHS

/** Whole-number percentage of a level from 0 to 1, clamped to 0 through 100. */
export function toLevelPercent(level: number): number {
  return Math.round(Math.min(1, Math.max(0, level)) * 100)
}

export interface DropletIconProps {
  /** Remaining level, from 0 (empty) to 1 (full). */
  waterLevel: number
  /** Ink of the glyph, for both the unlit outline and the lit fill. */
  color: string
  /** Breathes, through the app's `statusbar-chip__breath` class. */
  isUrgent?: boolean
  size?: number
  isDisabled?: boolean
  iconToken?: DropletGlyph
  /** Accessible name. */
  ariaLabel?: string
}

/** Opacity of the full outline that stays visible under the lit glyph. */
const UNLIT_OPACITY = 0.4

/** Translucent water body, drawn only for the droplet glyph. */
const WATER_FILL_OPACITY = 0.25

/**
 * A glyph that shows a remaining level by height, so it reads without colour: a faint full outline with a lit copy
 * clipped from the top. The lit copy rises from empty on arrival and eases to each new level, except under reduced
 * motion.
 */
export const DropletIcon = memo(function DropletIcon({ waterLevel, color, isUrgent = false, size = 20, isDisabled = false, iconToken = 'droplet', ariaLabel }: DropletIconProps) {
  const level = Math.max(0, Math.min(1, waterLevel))
  const reducedMotion = useReducedMotion()
  const [filled, setFilled] = useState(reducedMotion === true)
  useEffect(() => {
    setFilled(true)
  }, [])

  const Glyph = GLYPHS[iconToken] ?? Droplet
  const insetPercent = Number(((1 - (filled ? level : 0)) * 100).toFixed(2))

  return (
    <div
      className={cn('relative inline-flex items-center justify-center', isUrgent && !isDisabled && 'statusbar-chip__breath [--chip-breath-period:2s]')}
      style={{ width: size, height: size }}
      role="img"
      aria-label={ariaLabel ?? (isDisabled ? 'Break reminder is off' : 'Break reminder')}
      data-theme-icon={iconToken}
      data-water-level={toLevelPercent(level)}
    >
      <Glyph aria-hidden="true" data-water-layer="base" size={size} className="absolute inset-0" style={{ color: isDisabled ? 'var(--theme-muted-foreground)' : color, opacity: UNLIT_OPACITY }} />
      {!isDisabled && (
        <Glyph
          aria-hidden="true"
          data-water-layer="lit"
          size={size}
          className="absolute inset-0 transition-[clip-path] duration-[600ms] ease-out motion-reduce:transition-none"
          {...(iconToken === 'droplet' ? { fill: 'currentColor', fillOpacity: WATER_FILL_OPACITY } : {})}
          style={{ color, clipPath: `inset(${insetPercent}% 0 0 0)` }}
        />
      )}
    </div>
  )
})
