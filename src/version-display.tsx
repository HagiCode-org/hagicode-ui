import { memo, useId } from 'react'
import { cn } from './utils.js'

export interface PlainVersionDisplayProps {
  version: string
  /** Makes the version a button. */
  onClick?: () => void
  title?: string
  testId?: string
  className?: string
}

/**
 * A version number as plain text, or as a quiet status bar chip when it can be pressed. The chip's surface is the app's
 * `statusbar-chip` class.
 */
export const PlainVersionDisplay = memo(function PlainVersionDisplay({ version, onClick, title, testId, className }: PlainVersionDisplayProps) {
  if (onClick) {
    return (
      <button type="button" title={title} data-testid={testId} data-tone="neutral" data-emphasis="quiet" className={cn('statusbar-chip text-xs font-medium', className)} onClick={onClick}>
        {version}
      </button>
    )
  }

  return (
    <span className={cn('inline-flex h-9 items-center px-2 text-xs font-medium text-muted-foreground', className)} title={title} data-testid={testId}>
      {version}
    </span>
  )
})

/** Pulse duration and opacity of the ring, by intensity 1 to 5. */
const RING_PULSE: Record<number, { duration: string; opacity: string }> = {
  1: { duration: '2s', opacity: '0.3' },
  2: { duration: '1.5s', opacity: '0.5' },
  3: { duration: '1s', opacity: '0.7' },
  4: { duration: '0.75s', opacity: '0.85' },
  5: { duration: '0.5s', opacity: '1' },
}

/** A ring that pulses faster and brighter as `intensity` (1 to 5) rises. Needs `version-display.css`. */
export const EnergyRing = memo(function EnergyRing({ intensity }: { intensity: number }) {
  const { duration, opacity } = RING_PULSE[intensity] ?? RING_PULSE[1]

  return (
    <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" style={{ overflow: 'visible' }}>
      <circle cx="50" cy="50" r="45" fill="none" strokeWidth="2" className="energy-ring animate-energy-ring-pulse" style={{ animationDuration: duration, opacity }} />
    </svg>
  )
})

/** Particles orbiting on the ring's radius: two per step of `intensity` (1 to 5). Needs `version-display.css`. */
export const VersionParticles = memo(function VersionParticles({ intensity }: { intensity: number }) {
  const count = RING_PULSE[intensity] ? intensity * 2 : 2

  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none animate-particle-orbit" style={{ overflow: 'visible' }}>
      {Array.from({ length: count }, (_, index) => {
        const angle = ((360 / count) * index * Math.PI) / 180

        return (
          <div
            key={index}
            className={`version-particle particle-glow ${intensity === 5 ? 'particle-glow-critical' : ''}`}
            style={{
              position: 'absolute',
              left: `${50 + 45 * Math.cos(angle)}%`,
              top: `${50 + 45 * Math.sin(angle)}%`,
              width: '4px',
              height: '4px',
              borderRadius: '50%',
              transform: 'translate(-50%, -50%)',
            }}
          />
        )
      })}
    </div>
  )
})

export interface GamifiedVersionDisplayProps {
  version: string
  /** Named in the default accessible name. */
  latestVersion?: string
  /** 1 to 5: the ring's colour and speed, and the number of particles. */
  intensity: number
  onClick: () => void
  /** Replaces the default English accessible name. */
  label?: string
  /** Read after the name when set, such as how long the update has been waiting. The app decides when. */
  urgencyMessage?: string
  title?: string
  testId?: string
  className?: string
  /** False lets the ring and particles rest until the chip is hovered or focused. */
  ambientMotionEnabled?: boolean
}

/** A version chip that says an update is waiting, with a pulsing ring and orbiting particles. Needs `version-display.css`. */
export const GamifiedVersionDisplay = memo(function GamifiedVersionDisplay({
  version,
  latestVersion = '',
  intensity,
  onClick,
  label,
  urgencyMessage,
  title,
  testId,
  className,
  ambientMotionEnabled = true,
}: GamifiedVersionDisplayProps) {
  const urgencyId = useId()

  return (
    <button
      type="button"
      aria-label={label ?? `Update available. Current version: ${version}, Latest version: ${latestVersion}. Click to view update information.`}
      aria-describedby={urgencyMessage ? urgencyId : undefined}
      title={title}
      data-testid={testId}
      data-tone="primary"
      data-emphasis="live"
      className={cn('statusbar-chip gamified-version-indicator', `version-indicator-intensity-${intensity}`, className)}
      data-ambient-motion={ambientMotionEnabled ? 'on' : 'off'}
      onClick={onClick}
    >
      {urgencyMessage ? (
        <span id={urgencyId} className="sr-only">
          {urgencyMessage}
        </span>
      ) : null}
      <EnergyRing intensity={intensity} />
      <VersionParticles intensity={intensity} />
      <span className="relative z-10 text-xs font-medium text-foreground">{version}</span>
    </button>
  )
})
