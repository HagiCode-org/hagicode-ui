import { useState } from 'react'
import { Eye, Pencil } from 'lucide-react'
import type { RepositoryAccess } from './repository-scope.js'
import { Tooltip, TooltipContent, TooltipTrigger } from './tooltip.js'

export type AccessZoneSide = RepositoryAccess

export interface AccessZoneSweep {
  side: AccessZoneSide
  /** A new id remounts the sweep element, so the animation restarts on every click. */
  id: number
}

export interface AccessZoneHalf {
  pressed: boolean
  onClick: () => void
  /** Accessible name of the half, such as `docs-vault: Reference`. */
  label: string
  /** Hover hint for the hinted card. */
  tooltip: string
  testId: string
}

/**
 * Click feedback for a card with left (reference) and right (edit) halves: the sweep.
 * It never touches selection, so each card keeps its own handlers. The invite arrival has no memory: the hinted card
 * plays it every time it mounts.
 */
export function useAccessZoneFeedback() {
  const [sweep, setSweep] = useState<AccessZoneSweep | null>(null)

  const play = (side: AccessZoneSide) => {
    setSweep((previous) => ({ side, id: (previous?.id ?? 0) + 1 }))
  }

  return { sweep, play }
}

/** Hint gutter and invite classes for the card root. The caller adds the card's own classes. */
export function accessZoneCardClasses({ showActionHints, isSelected, disabled }: { showActionHints: boolean; isSelected: boolean; disabled: boolean }): string[] {
  return [
    // The hint gutters only exist while the hint icons are drawn; once selected they are gone.
    showActionHints && !isSelected ? 'monospecs-repository-card--hinted' : '',
    showActionHints && !isSelected && !disabled ? 'monospecs-repository-card--invite' : '',
  ]
}

interface AccessZonesProps {
  /** Prefix for the hint and sweep test ids, such as `repository-card`. */
  testIdPrefix: string
  disabled: boolean
  showActionHints: boolean
  isSelected: boolean
  sweep: AccessZoneSweep | null
  read: AccessZoneHalf
  write: AccessZoneHalf
}

/**
 * The left/right zone layer of a scope card: two zone buttons, the hint icons on the hinted card, and the sweep.
 * Render it as the first children of the card root, after any avatar, so the zones sit above the card. Needs
 * `repository-card.css`.
 */
export function AccessZones({ testIdPrefix, disabled, showActionHints, isSelected, sweep, read, write }: AccessZonesProps) {
  const renderZone = (side: AccessZoneSide, half: AccessZoneHalf) => {
    const button = (
      <button
        type="button"
        disabled={disabled}
        onClick={half.onClick}
        aria-pressed={half.pressed}
        aria-label={half.label}
        data-testid={half.testId}
        className={['monospecs-repository-card__zone', `monospecs-repository-card__zone--${side}`, half.pressed ? 'monospecs-repository-card__zone--active' : ''].filter(Boolean).join(' ')}
      ></button>
    )

    if (!showActionHints || disabled) {
      return button
    }

    return (
      <Tooltip>
        <TooltipTrigger asChild>{button}</TooltipTrigger>
        <TooltipContent side="top">{half.tooltip}</TooltipContent>
      </Tooltip>
    )
  }

  return (
    <>
      {renderZone('read', read)}
      {renderZone('write', write)}

      {/* Once the card is selected, the content icon + badge already show the state, so the hints go away. */}
      {showActionHints && !isSelected ? (
        <>
          <Eye aria-hidden="true" data-testid={`${testIdPrefix}-hint-read`} className="monospecs-repository-card__hint monospecs-repository-card__hint--read" />
          <Pencil aria-hidden="true" data-testid={`${testIdPrefix}-hint-write`} className="monospecs-repository-card__hint monospecs-repository-card__hint--write" />
        </>
      ) : null}

      {sweep ? (
        <span
          key={sweep.id}
          aria-hidden="true"
          data-testid={`${testIdPrefix}-sweep`}
          data-side={sweep.side}
          className={`monospecs-repository-card__sweep monospecs-repository-card__sweep--${sweep.side}`}
        />
      ) : null}
    </>
  )
}
